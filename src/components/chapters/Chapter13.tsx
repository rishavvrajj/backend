import { Callout } from "@/components/Callout";
import { CodeBlock } from "@/components/CodeBlock";

export function Chapter13() {
  return (
    <>
      <div className="space-y-2 mb-6">
        <h2 id="grpc-and-inter-service-communication" className="text-lg font-serif font-bold">
          gRPC & Inter-Service Communication: Protobuf Contracts, HTTP/2 & Streaming
        </h2>
      </div>

      <p className="text-base">
        A first-principles walkthrough of the RPC framework powering internal microservice fleets at Google, Netflix, and Uber. Covering Protocol Buffers binary serialization, the HTTP/2 multiplexed transport, the four streaming call types, deadlines and metadata propagation, gRPC interceptors, and production resilience.
      </p>

      <div className="my-6 p-6 rounded-xl bg-card border border-border shadow-sm font-mono text-xs space-y-2">
        <div className="text-primary font-bold">THE THREE PILLARS OF gRPC</div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-foreground/80">
          <div><strong>1. Contract-First:</strong> API described in `.proto` files with code generation</div>
          <div><strong>2. Protobuf Binary:</strong> Compact wire format using field numbers instead of names</div>
          <div><strong>3. HTTP/2 Transport:</strong> Multiplexed streams supporting full bidirectional streaming</div>
        </div>
      </div>

      <h3 id="what-grpc-actually-is" className="text-lg font-serif font-bold  pt-4 mb-2">
        1. What gRPC Actually Is & Why It Exists
      </h3>
      <p className="text-base">
        gRPC is a framework for calling a function on another machine as if it were local. While REST models resources as nouns, gRPC models operations as verbs (remote procedure calls). It replaces bulky text JSON with compact binary Protocol Buffers and replaces HTTP/1.1 with multiplexed HTTP/2.
      </p>

      <h3 id="protocol-buffers-and-wire-format" className="text-lg font-serif font-bold  pt-4 mb-2">
        2. Protocol Buffers: Contracts & Wire Format
      </h3>
      <p className="text-base">
        The <code>.proto</code> file is the single source of truth. Field numbers (e.g., <code>string id = 1;</code>) are the true identity on the wire, not field names. Protobuf encodes data using tiny tags and variable-length integers (varints) without quotes, commas, or field names, resulting in payloads 3-10x smaller than JSON.
      </p>

      <CodeBlock
        language="python"
        filename="grpc_server.py"
        code={`from concurrent import futures
import grpc
import user_pb2 as pb
import user_pb2_grpc as pb_grpc

class UserService(pb_grpc.UserServiceServicer):
    def GetUser(self, request, context):
        if not request.id:
            context.abort(grpc.StatusCode.INVALID_ARGUMENT, "id is required")
        user = pb.User(id=request.id, email="ada@example.com", full_name="Ada")
        return pb.GetUserResponse(user=user)

def serve():
    server = grpc.server(futures.ThreadPoolExecutor(max_workers=10))
    pb_grpc.add_UserServiceServicer_to_server(UserService(), server)
    server.add_insecure_port("[::]:50051")
    server.start()
    server.wait_for_termination()`}
      />

      <Callout type="tip" title="gRPC Summary">
        gRPC enables high-performance, typed inter-service communication using Protocol Buffers and multiplexed HTTP/2. Use it for internal microservice architectures with strict contracts, and rely on unary/streaming calls, propagated deadlines, and interceptors for robust distributed systems.
      </Callout>
    </>
  );
}
