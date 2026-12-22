# Phase 2: Kubernetes Deployment (`blood-donor-finder`)

## Cluster & Services
- Cluster: Docker Desktop Kubernetes (multi-node `desktop-worker`, `desktop-worker2`, `desktop-worker3`)
- Frontend: `k8s/frontend.yaml` (2 replicas, `NodePort` `30081` -> container port `80`)
- Backend: `k8s/backend.yaml` (1 replica, `ClusterIP` on port `5000`)

## Image Loading Note
- Set `imagePullPolicy: Never` for `blood-donor-finder-frontend:local` and `blood-donor-finder-backend:local`.
- Exported with `docker save` and imported into each worker node's `k8s.io` containerd namespace via `docker exec -i <node> ctr -n k8s.io images import - < <file.tar>`.