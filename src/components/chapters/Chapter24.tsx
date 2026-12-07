import { Callout } from "@/components/Callout";
import { CodeBlock } from "@/components/CodeBlock";

export function Chapter24() {
  return (
    <>
      <div className="space-y-2 mb-6">
        <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 24 / Production</span>
        <h2 id="websockets-and-real-time" className="text-3xl font-serif font-bold text-foreground">
          WebSockets & Real-Time: Persistent TCP Connections, Heartbeats & Pub/Sub Backplanes
        </h2>
      </div>

      <p>
        Standard HTTP is fundamentally request-driven: the client must initiate every interaction, making server-to-client push communication impossible without polling (HTTP polling or long-polling), which wastes bandwidth and introduces latency. Applications requiring real-time bidirectional communication—chat apps, collaborative document editing, financial tickers, and live dashboards—require persistent full-duplex connections.
      </p>

      <p>
        This chapter examines how WebSockets upgrade HTTP connections to TCP sockets, protocol framing and masking, ping/pong heartbeat health checks, and scaling stateful WebSocket connections across multiple load-balanced backend nodes using a Redis Pub/Sub backplane.
      </p>

      <div className="my-6 p-6 rounded-xl bg-card border border-border shadow-sm font-mono text-xs space-y-2">
        <div className="text-primary font-bold">WEBSOCKET LIFECYCLE & ARCHITECTURE</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-foreground/80">
          <div><strong>HTTP Upgrade:</strong> Transitioning request-response HTTP into a persistent TCP socket.</div>
          <div><strong>Full-Duplex:</strong> Both client and server can send frames simultaneously over one socket.</div>
          <div><strong>Heartbeats:</strong> Ping/Pong frames to detect dead connections behind NAT firewalls.</div>
          <div><strong>Redis Pub/Sub:</strong> Distributing messages across multi-node server clusters.</div>
        </div>
      </div>

      <h3 id="http-upgrade-handshake-and-framing" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        1. HTTP Upgrade Handshake & Framing
      </h3>
      <p>
        A WebSocket connection starts life as a standard HTTP/1.1 GET request containing special upgrade headers:
      </p>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85">
        <li><code>Connection: Upgrade</code></li>
        <li><code>Upgrade: websocket</code></li>
        <li><code>Sec-WebSocket-Key: [nonce]</code></li>
      </ul>
      <p>
        If the server supports WebSockets, it responds with HTTP status `101 Switching Protocols`, and the TCP socket remains open, switching from HTTP request semantics to binary/text WebSocket framing.
      </p>

      <h3 id="production-implementations-go-and-python" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        2. Production Implementations: Go WebSocket Server & Redis Pub/Sub
      </h3>
      <p>
        Below is an idiomatic Go WebSocket server using gorilla/websocket and a Python FastAPI WebSocket broadcast endpoint.
      </p>

      <CodeBlock
        language="go"
        filename="websocket_server.go"
        code={`package main

import (
	"log/slog"
	"net/http"
	"github.com/gorilla/websocket"
)

var upgrader = websocket.Upgrader{
	ReadBufferSize:  1024,
	WriteBufferSize: 1024,
	CheckOrigin:     func(r *http.Request) bool { return true }, // Configure CORS securely in production
}

func HandleWebSocket(w http.ResponseWriter, r *http.Request) {
	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		slog.Error("Failed to upgrade WebSocket", slog.String("error", err.Error()))
		return
	}
	defer conn.Close()

	for {
		messageType, p, err := conn.ReadMessage()
		if err != nil {
			slog.Info("Client disconnected or read error", slog.String("error", err.Error()))
			break
		}
		slog.Info("Received WebSocket message", slog.String("msg", string(p)))

		// Echo message back to client
		if err := conn.WriteMessage(messageType, p); err != nil {
			slog.Error("Failed to write WebSocket message", slog.String("error", err.Error()))
			break
		}
	}
}`}
      />

      <p className="mt-4">
        Python FastAPI WebSocket manager:
      </p>

      <CodeBlock
        language="python"
        filename="ws_manager.py"
        code={`from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from typing import List

app = FastAPI()

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: str):
        for connection in self.active_connections:
            await connection.send_text(message)

manager = ConnectionManager()

@app.websocket("/ws/{client_id}")
async def websocket_endpoint(websocket: WebSocket, client_id: int):
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            await manager.broadcast(f"Client #{client_id}: {data}")
    except WebSocketDisconnect:
        manager.disconnect(websocket)
        await manager.broadcast(f"Client #{client_id} left the chat")`}
      />

      <h3 id="security-considerations" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        3. Security Considerations
      </h3>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85">
        <li><strong>Origin Header Validation:</strong> Always validate the `Origin` header during the WebSocket upgrade handshake to prevent Cross-Site WebSocket Hijacking (CSWSH) attacks.</li>
      </ul>

      <h3 id="performance-trade-offs" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        4. Performance Trade-offs & Scaling
      </h3>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85">
        <li><strong>Stateful Connections:</strong> Unlike stateless HTTP servers that scale effortlessly behind simple load balancers, WebSockets maintain persistent memory state per client socket. Multi-node clusters require a Redis Pub/Sub backplane to route messages between users connected to different backend instances.</li>
      </ul>

      <h3 id="failure-modes-and-mitigation" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        5. Failure Modes & Mitigation
      </h3>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85">
        <li><strong>Half-Open Sockets:</strong> Network drops or idle timeouts can leave TCP sockets in a half-open state where neither side notices the disconnect. <em>Mitigation:</em> Implement periodic ping/pong heartbeat frames (e.g., every 30 seconds).</li>
      </ul>

      <h3 id="testing-strategies" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        6. Testing Strategies
      </h3>
      <p>
        Use automated WebSocket client libraries in integration tests to connect to test server endpoints, dispatch test messages, and assert correct message framing and broadcast reception.
      </p>

      <h3 id="practical-production-guidance" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        7. Practical Production Guidance
      </h3>
      <Callout type="tip" title="WebSocket Production Checklist">
        <ul className="list-disc pl-5 space-y-1 text-xs">
          <li>Configure load balancers (like AWS ALB or Nginx) with appropriate idle timeout settings (exceeding your heartbeat interval).</li>
          <li>Integrate Redis Pub/Sub backplanes when scaling WebSocket backends horizontally across multiple pods.</li>
        </ul>
      </Callout>

      <h3 id="glossary" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        8. Glossary
      </h3>
      <dl className="space-y-2 text-sm">
        <div>
          <dt className="font-semibold text-foreground">Full-Duplex</dt>
          <dd className="text-foreground/80">Communication channel where both parties can transmit data simultaneously.</dd>
        </div>
        <div>
          <dt className="font-semibold text-foreground">Heartbeat</dt>
          <dd className="text-foreground/80">Periodic ping/pong frames sent over a connection to verify that the remote peer is still alive.</dd>
        </div>
      </dl>

      <h3 id="review-questions" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        9. Review Questions
      </h3>
      <ol className="list-decimal pl-6 space-y-2 text-foreground/85 text-sm">
        <li>How does the HTTP Upgrade handshake transition a request-response TCP socket into a persistent WebSocket connection?</li>
        <li>Why do stateful WebSocket servers require a Redis Pub/Sub backplane when scaled across multiple backend nodes?</li>
        <li>What is the purpose of ping/pong heartbeat frames in WebSocket connection management?</li>
        <li>How does Cross-Site WebSocket Hijacking (CSWSH) occur, and how is it mitigated?</li>
        <li>What are the memory and file descriptor implications of maintaining 100,000 concurrent WebSocket connections on a single server?</li>
      </ol>

      <h3 id="references" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        10. References & Citations
      </h3>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85 text-sm">
        <li>RFC 6455: The WebSocket Protocol (IETF).</li>
        <li>High Performance Browser Networking (Ilya Grigorik).</li>
      </ul>
    </>
  );
}
