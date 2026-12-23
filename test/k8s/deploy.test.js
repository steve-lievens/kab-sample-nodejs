// Deploys app-deploy.yaml to the local Rancher Desktop cluster and checks it.
// Requires: kubectl, the "rancher-desktop" kube context, and the image built beforehand:
//   docker build -t kab-sample-nodejs:0.1.0 .
// Run with: npm run test:k8s
var expect = require('chai').expect;
var http = require('http');
var path = require('path');
var childProcess = require('child_process');

const ROOT = path.join(__dirname, '..', '..');
const MANIFEST = path.join(ROOT, 'app-deploy.yaml');
const NAMESPACE = 'kab-demo';
const NAME = 'kab-sample-nodejs';
const LOCAL_PORT = 38080;
const url = 'http://localhost:' + LOCAL_PORT;

function run(cmd, args) {
    return childProcess.execFileSync(cmd, args, { cwd: ROOT, encoding: 'utf8' }).trim();
}

function kubectl(args) {
    return run('kubectl', args);
}

function get(path, done) {
    http.get(url + path, function (response) {
        var body = '';
        response.on('data', function (chunk) { body += chunk; });
        response.on('end', function () { done(response.statusCode, body); });
    }).on('error', done);
}

describe('app-deploy.yaml on Rancher Desktop', function () {
    this.timeout(180000);

    var createdNamespace = false;
    var portForward;
    var podName;

    before(function (done) {
        expect(kubectl(['config', 'current-context'])).to.equal('rancher-desktop');

        // app-deploy.yaml does not create its namespace.
        try {
            kubectl(['get', 'namespace', NAMESPACE]);
        } catch (e) {
            kubectl(['create', 'namespace', NAMESPACE]);
            createdNamespace = true;
        }
        kubectl(['apply', '-f', MANIFEST]);
        kubectl(['-n', NAMESPACE, 'rollout', 'status', 'deployment/' + NAME, '--timeout=150s']);
        podName = kubectl(['-n', NAMESPACE, 'get', 'pods', '-l', 'app=' + NAME,
            '-o', 'jsonpath={.items[0].metadata.name}']);

        portForward = childProcess.spawn('kubectl',
            ['-n', NAMESPACE, 'port-forward', 'service/' + NAME, LOCAL_PORT + ':3000']);
        var forwarding = false;
        portForward.stdout.on('data', function (data) {
            if (!forwarding && String(data).indexOf('Forwarding from') !== -1) {
                forwarding = true;
                done();
            }
        });
        portForward.on('error', done);
    });

    after(function () {
        if (portForward) {
            portForward.kill();
        }
        kubectl(['delete', '-f', MANIFEST, '--ignore-not-found']);
        if (createdNamespace) {
            kubectl(['delete', 'namespace', NAMESPACE, '--ignore-not-found']);
        }
    });

    it('deployment has all replicas available', function () {
        var status = JSON.parse(kubectl(['-n', NAMESPACE, 'get', 'deployment', NAME, '-o', 'json'])).status;
        expect(status.availableReplicas).to.equal(status.replicas);
    });

    it('service is a NodePort with an allocated port', function () {
        var service = JSON.parse(kubectl(['-n', NAMESPACE, 'get', 'service', NAME, '-o', 'json']));
        expect(service.spec.type).to.equal('NodePort');
        expect(service.spec.ports[0].nodePort).to.be.a('number');
    });

    it('/ready returns 200', function (done) {
        get('/ready', function (status) {
            expect(status).to.equal(200);
            done();
        });
    });

    it('/live returns 200', function (done) {
        get('/live', function (status) {
            expect(status).to.equal(200);
            done();
        });
    });

    it('/gethostinfo returns the pod name as hostname', function (done) {
        get('/gethostinfo', function (status, body) {
            expect(status).to.equal(200);
            expect(JSON.parse(body).hostname).to.equal(podName);
            done();
        });
    });
});
