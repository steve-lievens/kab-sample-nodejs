# kab-sample-nodejs

A simple Node.js Express application used as a sample workload for Kubernetes. It serves a static page from `public/` and exposes a small REST API that returns the pod's hostname and region.

## Endpoints

| Method | Path           | Description                                          |
| ------ | -------------- | ---------------------------------------------------- |
| GET    | `/`            | Static web page from `public/`                       |
| GET    | `/ready`       | Readiness probe, returns `{"status":"UP"}`           |
| GET    | `/live`        | Liveness probe, returns `{"status":"UP"}`            |
| GET    | `/gethostinfo` | Returns `{"hostname": "...", "region": "..."}`       |

## Configuration

| Variable | Default | Description                                  |
| -------- | ------- | -------------------------------------------- |
| `PORT`   | `3000`  | Port the server listens on                   |
| `REGION` | unset   | Value returned as `region` by `/gethostinfo` |

## Run locally

```sh
npm install
npm start
```

Then open <http://localhost:3000>.

## Test

```sh
npm test
```

The tests start the server on `PORT`, so stop anything else using that port first.

## Docker

```sh
docker build -t kab-sample-nodejs:0.1.0 .
docker run --rm -p 3000:3000 -e REGION=local kab-sample-nodejs:0.1.0
```

## Kubernetes

[`app-deploy.yaml`](app-deploy.yaml) defines a ConfigMap (`REGION`), a Deployment and a NodePort Service in the `kab-demo` namespace. The Deployment uses `/ready` and `/live` for its probes and runs as a non-root user with a read-only root filesystem.

```sh
kubectl create namespace kab-demo
kubectl apply -f app-deploy.yaml
```

The image must be available to the cluster (build it first, see above).

An integration test deploys the manifest to a local Rancher Desktop cluster and checks it. It needs `kubectl`, the `rancher-desktop` kube context and the image built beforehand:

```sh
npm run test:k8s
```

## License

Apache-2.0
