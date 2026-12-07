import { Callout } from "@/components/Callout";
import { CodeBlock } from "@/components/CodeBlock";

export function Chapter21() {
  return (
    <>
      <div className="space-y-2 mb-6">
        <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 21 / Production</span>
        <h2 id="docker-k8s-and-ci-cd" className="text-3xl font-serif font-bold text-foreground">
          Docker, Kubernetes & CI/CD: Containerization, Orchestration & GitOps Pipelines
        </h2>
      </div>

      <p>
        The perennial developer grievance—”it works on my machine”—stems from environment drift: missing system libraries, mismatched kernel versions, or differing configuration files. Containerization solves this by packaging code with its exact runtime dependencies. However, running containers at scale across distributed cloud clusters requires robust orchestration (Kubernetes) and automated deployment pipelines (CI/CD).
      </p>

      <p>
        This chapter explores the Linux kernel primitives underlying containers (namespaces and cgroups), Docker multi-stage build patterns for secure minimal images, Kubernetes core objects (Pods, Deployments, Probes), and continuous deployment pipelines.
      </p>

      <div className="my-6 p-6 rounded-xl bg-card border border-border shadow-sm font-mono text-xs space-y-2">
        <div className="text-primary font-bold">CONTAINERIZATION & ORCHESTRATION STACK</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-foreground/80">
          <div><strong>Namespaces:</strong> Kernel isolation for PIDs, mount points, networks, and hostnames.</div>
          <div><strong>cgroups:</strong> Hardware resource metering and limiting (CPU shares, memory caps).</div>
          <div><strong>Kubernetes:</strong> Automated scheduling, self-healing, scaling, and service discovery.</div>
          <div><strong>Probes:</strong> Liveness, readiness, and startup health checks for zero-downtime rollouts.</div>
        </div>
      </div>

      <h3 id="linux-container-primitives-namespaces-and-cgroups" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        1. Linux Container Primitives: Namespaces & cgroups
      </h3>
      <p>
        Containers are not lightweight virtual machines; they are standard Linux processes isolated by two core kernel features:
      </p>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85">
        <li><strong>Namespaces:</strong> Virtualize system resources so a process believes it has its own isolated system. Types include PID (process IDs), NET (network interfaces), MNT (mount points), IPC (inter-process communication), and UTS (hostname).</li>
        <li><strong>Control Groups (cgroups):</strong> Enforce hard resource boundaries. cgroups limit how much CPU, memory, I/O bandwidth, and network traffic a containerized process can consume, preventing a rogue container from starving the host node.</li>
      </ul>

      <h3 id="docker-multi-stage-builds" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        2. Docker Multi-Stage Builds & Image Security
      </h3>
      <p>
        Shipping build toolchains (Go compilers, npm, pip, header files) into production container images bloats image size and introduces massive security attack surfaces. <strong>Multi-stage builds</strong> allow compiling binaries in a heavy builder image and copying only the compiled static binary into a minimal scratch or Alpine base image.
      </p>

      <h3 id="kubernetes-architecture-and-probes" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        3. Kubernetes Architecture & Health Probes
      </h3>
      <p>
        Kubernetes orchestrates containerized workloads across server clusters. Key objects include:
      </p>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85">
        <li><strong>Pod:</strong> The atomic scheduling unit in Kubernetes, containing one or more tightly coupled containers sharing network and storage namespaces.</li>
        <li><strong>Deployment:</strong> Manages replica sets, ensuring the desired number of pod replicas run and handling rolling updates.</li>
        <li><strong>Service & Ingress:</strong> Provide internal load balancing and external routing to pods.</li>
        <li><strong>Probes:</strong> Liveness (restarts dead containers), Readiness (stops routing traffic to pods that aren't ready), and Startup (protects slow-starting legacy apps).</li>
      </ul>

      <h3 id="production-implementations-dockerfile-and-kubernetes-yaml" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        4. Production Implementations: Dockerfile & Kubernetes Deployment YAML
      </h3>
      <p>
        Below is a production-grade Docker multi-stage build and a Kubernetes deployment manifest with health probes.
      </p>

      <CodeBlock
        language="dockerfile"
        filename="Dockerfile"
        code={`# Stage 1: Build binary
FROM golang:1.23-alpine AS builder
WORKDIR /app
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -ldflags="-s -w" -o /bin/server ./cmd/server

# Stage 2: Minimal runtime image
FROM alpine:3.21
RUN apk --no-cache add ca-certificates
COPY --from=builder /bin/server /bin/server
EXPOSE 8080
USER 10001:10001
CMD ["/bin/server"]`}
      />

      <p className="mt-4">
        Kubernetes Deployment manifest with probes:
      </p>

      <CodeBlock
        language="yaml"
        filename="deployment.yaml"
        code={`apiVersion: apps/v1
kind: Deployment
metadata:
  name: backend-service
spec:
  replicas: 3
  selector:
    matchLabels:
      app: backend
  template:
    metadata:
      labels:
        app: backend
    spec:
      containers:
      - name: backend
        image: myregistry.azurecr.io/backend:v1.4.2
        ports:
        - containerPort: 8080
        resources:
          limits:
            cpu: "500m"
            memory: "512Mi"
          requests:
            cpu: "100m"
            memory: "128Mi"
        livenessProbe:
          httpGet:
            path: /health/live
            port: 8080
          initialDelaySeconds: 10
          periodSeconds: 15
        readinessProbe:
          httpGet:
            path: /health/ready
            port: 8080
          initialDelaySeconds: 5
          periodSeconds: 5`}
      />

      <h3 id="security-considerations" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        5. Security Considerations
      </h3>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85">
        <li><strong>Non-Root Containers:</strong> Never run container processes as root (`USER 10001`). If an attacker exploits a remote code execution vulnerability, root container privileges allow container breakout to the underlying host kernel.</li>
      </ul>

      <h3 id="performance-trade-offs" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        6. Performance Trade-offs
      </h3>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85">
        <li><strong>Resource Limits vs CPU Throttling:</strong> Over-restricting CPU limits in Kubernetes can cause severe CFS (Completely Fair Scheduler) throttling latency spikes. Always load-test resource requests and limits.</li>
      </ul>

      <h3 id="failure-modes-and-mitigation" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        7. Failure Modes & Mitigation
      </h3>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85">
        <li><strong>CrashLoopBackOff Due to Misconfigured Probes:</strong> If readiness probes test an endpoint before database connection pools initialize, Kubernetes kills the pod in an endless loop. <em>Mitigation:</em> Use startup probes with longer initial delays.</li>
      </ul>

      <h3 id="testing-strategies" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        8. Testing Strategies
      </h3>
      <p>
        Validate container images in CI/CD using vulnerability scanners (Trivy, Grype) to check base OS layers and pinned package dependencies for CVEs before pushing to production container registries.
      </p>

      <h3 id="practical-production-guidance" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        9. Practical Production Guidance
      </h3>
      <Callout type="tip" title="Kubernetes Production Best Practices">
        <ul className="list-disc pl-5 space-y-1 text-xs">
          <li>Pin container image tags explicitly (avoid `latest`); use immutable SHA digests or semantic version tags.</li>
          <li>Configure Horizontal Pod Autoscalers (HPA) based on custom Prometheus metrics or CPU utilization.</li>
        </ul>
      </Callout>

      <h3 id="glossary" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        10. Glossary
      </h3>
      <dl className="space-y-2 text-sm">
        <div>
          <dt className="font-semibold text-foreground">Namespace</dt>
          <dd className="text-foreground/80">A Linux kernel isolation primitive wrapping global system resources into abstracted views.</dd>
        </div>
        <div>
          <dt className="font-semibold text-foreground">cgroup</dt>
          <dd className="text-foreground/80">Control group: a Linux kernel feature that restricts and monitors resource usage for process groups.</dd>
        </div>
        <div>
          <dt className="font-semibold text-foreground">Readiness Probe</dt>
          <dd className="text-foreground/80">A Kubernetes health check determining whether a pod is ready to accept incoming traffic.</dd>
        </div>
      </dl>

      <h3 id="review-questions" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        11. Review Questions
      </h3>
      <ol className="list-decimal pl-6 space-y-2 text-foreground/85 text-sm">
        <li>How do Linux namespaces and cgroups work together to provide container isolation?</li>
        <li>What are the security and image size benefits of Docker multi-stage builds?</li>
        <li>What is the difference between a Liveness Probe and a Readiness Probe in Kubernetes?</li>
        <li>Why is running container processes as root considered a severe security risk?</li>
        <li>How does CPU throttling occur when Kubernetes container resource limits are set too aggressively?</li>
      </ol>

      <h3 id="references" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        12. References & Citations
      </h3>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85 text-sm">
        <li>Kubernetes Official Documentation: Concepts & Architecture (kubernetes.io).</li>
        <li>Docker Documentation: Best practices for writing Dockerfiles (docs.docker.com).</li>
        <li>The Linux Programming Interface (Michael Kerrisk).</li>
      </ul>
    </>
  );
}
