import { Callout } from "@/components/Callout";
import { CodeBlock } from "@/components/CodeBlock";

export function Chapter16() {
  return (
    <>
      <div className="space-y-2 mb-6">
        <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 16 / Resilience</span>
        <h2 id="graceful-shutdown" className="text-3xl font-serif font-bold text-foreground">
          Graceful Shutdown: Teaching Your Backend Good Manners
        </h2>
      </div>

      <p>
        In distributed systems and cloud-native deployments, processes are ephemeral. Kubernetes pods scale up and down, load balancers drain nodes during rolling updates, and autoscalers terminate idle instances. When an orchestrator decides to stop your backend server, it does not politely wait for ongoing HTTP requests to finish; it sends a POSIX termination signal (<code>SIGTERM</code>) and starts a countdown timer (typically 30 seconds) before sending a fatal <code>SIGKILL</code>.
      </p>

      <p>
        If your application ignores signals or aborts execution immediately, every active client request in flight at that exact millisecond fails with a connection reset error (<code>ECONNRESET</code>), database transactions are left hanging in an indeterminate state, and connection pools corrupt internal socket states. <strong>Graceful shutdown</strong> is the engineering discipline of intercepting termination signals, rejecting new incoming traffic while actively draining in-flight requests, closing downstream connections in correct reverse order (LIFO), and exiting with zero data loss or dropped client connections.
      </p>

      <div className="my-6 p-6 rounded-xl bg-card border border-border shadow-sm font-mono text-xs space-y-2">
        <div className="text-primary font-bold">LIFECYCLE STATE MACHINE DURING TERMINATION</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-foreground/80">
          <div><strong>1. Active (Running):</strong> Accepting new connections & HTTP requests normally.</div>
          <div><strong>2. SIGTERM Received:</strong> Flipping internal readiness probe to unhealthy (stop router ingress).</div>
          <div><strong>3. Draining:</strong> Waiting for active request handlers to complete (bounded by context timeout).</div>
          <div><strong>4. Teardown:</strong> Closing database pools, Redis connections, background worker loops, then exit(0).</div>
        </div>
      </div>

      <h3 id="signal-trapping-and-os-primitives" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        1. Signal Trapping & Operating System Primitives
      </h3>
      <p>
        Unix and Linux operating systems communicate process lifecycle events through signals. For backend developers, two signals are paramount:
      </p>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85">
        <li><code>SIGINT</code> (Signal Interrupt, <code>Ctrl+C</code> in a terminal): Sent when an operator manually interrupts a running process in development.</li>
        <li><code>SIGTERM</code> (Signal Terminate, default kill signal): Sent by container runtimes like Docker, systemd, and Kubernetes to request clean process termination. Unlike <code>SIGKILL</code> (Signal 9), <code>SIGTERM</code> can be caught, handled, and ignored by application code.</li>
      </ul>

      <h3 id="production-implementations-go-and-python" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        3. Production Implementations: Go & Python
      </h3>
      <p>
        Below are idiomatic, production-ready implementations of graceful shutdown in Go and Python.
      </p>

      <CodeBlock
        language="go"
        filename="server_shutdown.go"
        code={`package main

import (
	"context"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"
)

func main() {
	logger := slog.New(slog.NewJSONHandler(os.Stdout, nil))

	mux := http.NewServeMux()
	mux.HandleFunc("/api/v1/health", func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
		w.Write([]byte("{\\"status\\":\\"ok\\"}"))
	})

	srv := &http.Server{
		Addr:         ":8080",
		Handler:      mux,
		ReadTimeout:  5 * time.Second,
		WriteTimeout: 10 * time.Second,
	}

	shutdownChan := make(chan os.Signal, 1)
	signal.Notify(shutdownChan, os.Interrupt, syscall.SIGTERM)

	go func() {
		logger.Info("Starting HTTP server", slog.String("addr", srv.Addr))
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			logger.Error("HTTP server failed", slog.String("error", err.Error()))
		}
	}()

	sig := <-shutdownChan
	logger.Info("Received shutdown signal, initiating graceful drain", slog.String("signal", sig.String()))

	ctx, cancel := context.WithTimeout(context.Background(), 15*time.Second)
	defer cancel()

	if err := srv.Shutdown(ctx); err != nil {
		logger.Error("HTTP server forced shutdown due to timeout", slog.String("error", err.Error()))
	} else {
		logger.Info("HTTP server stopped cleanly")
	}
}`}
      />

      <Callout type="tip" title="Kubernetes Production Checklist">
        <ul className="list-disc pl-5 space-y-1 text-xs">
          <li>Configure Kubernetes <code>terminationGracePeriodSeconds: 45</code>.</li>
          <li>Implement a <code>preStop</code> lifecycle hook with <code>sleep 5</code>.</li>
        </ul>
      </Callout>
    </>
  );
}
