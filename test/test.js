var expect = require('chai').expect;
var http = require('http');

// Start the server before testing
const server = require('../server').server;
const PORT = require('../server').PORT;
const url = "http://localhost:" + PORT;

describe('Node.js Express Simple template', function () {
    // Testing / endpoint, should return 200
    describe('/ endpoint', function () {
        it('status', function (done) {
            http.get(url + '/', function (response) {
                expect(response.statusCode).to.equal(200);
                done();
            });
        });
    });
});

// Stop the server after testing
after(done => {
    server.close(done);
});