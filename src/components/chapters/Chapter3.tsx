import { Callout } from "@/components/Callout";
import { CodeBlock } from "@/components/CodeBlock";

export function Chapter3() {
  return (
    <>
      <>
        <div className="space-y-2 mb-6">
          <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 03 / Foundations</span>
          <h2 id="serialization-the-shared-language-of-machines" className="text-3xl font-serif font-bold text-foreground">
            Serialization: The Shared Language of Machines
          </h2>
        </div>
        <p>
          A JavaScript client and a Rust/Go server have nothing in common at the level of data types. Serialization is how they talk anyway: both convert their native data to and from one agreed format for the trip across the network. This manual covers the language barrier, the common standard, text vs binary formats, JSON in depth, the OSI mental model, the end-to-end workflow, and an object-oriented Python implementation.
        </p>

        <div className="my-6 p-6 rounded-xl bg-card border border-border shadow-sm font-mono text-xs space-y-2">
          <div className="text-primary font-bold">CORE SERIALIZATION DEFINITIONS</div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-foreground/80">
            <div><strong>Serialization:</strong> converting native data (object/struct) into a common standard format</div>
            <div><strong>Deserialization:</strong> parsing the common format back into native data types</div>
            <div><strong>Language-Agnostic:</strong> works regardless of which programming language each side uses</div>
            <div><strong>Domain-Agnostic:</strong> works regardless of the environment / technology stack</div>
          </div>
        </div>

        <h3 id="the-language-barrier" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          1. The Language Barrier
        </h3>
        <p>
          A JavaScript frontend (loose, dynamic types) communicating with a Rust or Go backend (strict, compiled types) cannot natively understand each other's in-memory data structures. They need a universal language for the trip across the network.
        </p>

        <h3 id="serialize--deserialize" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          2. Serialize & Deserialize
        </h3>
        <p>
          <strong>Serialization</strong> converts native objects or structs into a common format (like JSON text) before transmission. <strong>Deserialization</strong> takes that format on the receiving end and parses it back into the target machine's native data structures.
        </p>

        <h3 id="agreeing-on-a-common-standard" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          3. Agreeing on a Common Standard
        </h3>
        <p>
          A format/standard is simply an agreed set of rules describing how data must be written. With both sides promising to send and receive data shaped like the agreed standard, cross-language communication becomes seamless.
        </p>

        <h3 id="text-based-vs-binary-formats" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          4. Text-Based vs Binary Formats
        </h3>
        <p>
          Serialization standards fall into two primary families:
        </p>
        <ul className="list-disc pl-6 space-y-2 text-foreground/85">
          <li><strong>Text-Based Formats:</strong> Human-readable (JSON, YAML, XML). You can open the payload and read it directly.</li>
          <li><strong>Binary Formats:</strong> Compiled into raw binary for compact, highly efficient transmission (Protocol Buffers, Avro). Not meant to be read by eye.</li>
        </ul>

        <h3 id="json-the-industry-standard" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          5. JSON: The Industry Standard
        </h3>
        <p>
          For traditional HTTP REST APIs, <strong>JSON</strong> (JavaScript Object Notation) is the default choice (~80% of communication). It is human-readable and maps cleanly onto fundamental data types across all programming languages.
        </p>

        <h3 id="json-syntax-rules" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          6. JSON Syntax Rules
        </h3>
        <ul className="list-disc pl-6 space-y-2 text-foreground/85">
          <li>Starts with <code>{`{`}</code> and ends with <code>{`}`}</code>.</li>
          <li>Keys must be strings wrapped in <strong>double quotes</strong> (e.g. <code>"name":</code>).</li>
          <li>Values are limited to fundamental types: string, number, boolean, array, or another nested object.</li>
          <li>Nested objects follow the exact same rules recursively.</li>
        </ul>

        <h3 id="the-osi-mental-model" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          7. The OSI Mental Model
        </h3>
        <p>
          As a backend engineer, you live almost entirely at the <strong>application layer</strong> (handling JSON). Below your code, the network stack transforms JSON into data frames, IP packets, and finally physical bits (0s and 1s) sent as electrical or optical signals across the wire, before reassembling it back into identical JSON on the receiving end.
        </p>

        <h3 id="the-end-to-end-workflow" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          8. The End-to-End Workflow
        </h3>
        <p>
          The complete round-trip involves four conversions per request/response cycle: Client gathers input → serializes to JSON → transmits over network → Server deserializes JSON to native struct → executes business logic → serializes response to JSON → transmits back → Client deserializes JSON to update UI.
        </p>

        <h3 id="serialization-in-code" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          9. Serialization in Code (Worked Python Implementation)
        </h3>
        <p>
          Below is a clean object-oriented Python implementation demonstrating Abstraction (Abstract Base Class contract), Inheritance, Polymorphism, and Encapsulation (keeping secrets like passwords off the wire):
        </p>

        <CodeBlock
          language="python"
          filename="serialize.py"
          code={`import json
from abc import ABC, abstractmethod
from dataclasses import dataclass, asdict, field

# ABSTRACTION: Serializer is an Abstract Base Class. The
# @abstractmethod forces subclasses to implement both directions.
class Serializer(ABC):
    @abstractmethod
    def serialize(self, obj) -> str: ...
    @abstractmethod
    def deserialize(self, data: str): ...

# INHERITANCE + POLYMORPHISM: JSONSerializer IS-A Serializer and
# overrides both methods.
class JSONSerializer(Serializer):
    def serialize(self, obj) -> str:
        return json.dumps(obj)
    def deserialize(self, data: str):
        return json.loads(data)

@dataclass
class BaseModel:
    id: int = 0

@dataclass
class Address:
    country: str
    phone: int

# ENCAPSULATION: __password is private, and to_dict() keeps
# the secret out of the serialized output.
@dataclass
class User(BaseModel):
    name: str = ""
    active: bool = True
    address: Address | None = None
    __password: str = ""

    def to_dict(self) -> dict:
        d = asdict(self)
        d.pop("_User__password", None)
        return d

if __name__ == "__main__":
    codec: Serializer = JSONSerializer()
    user = User(id=1, name="Ada", address=Address("India", 123456))

    payload = codec.serialize(user.to_dict())
    print(payload)
    # {"id": 1, "name": "Ada", "active": true, "address": {"country": "India", "phone": 123456}}

    incoming = '{"name": "Lin", "address": {"country": "IN", "phone": 42}}'
    data = codec.deserialize(incoming)
    print(data["name"], data["address"]["country"])  # Lin IN`}
        />

        <h3 id="serialization-glossary" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
          Serialization Glossary
        </h3>
        <div className="overflow-x-auto my-4">
          <table className="w-full text-left text-sm border-collapse border border-border">
            <thead>
              <tr className="bg-muted/50">
                <th className="p-2.5 border border-border">Term</th>
                <th className="p-2.5 border border-border">Meaning</th>
              </tr>
            </thead>
            <tbody>
              <tr><td className="p-2.5 border border-border font-medium">Serialization</td><td className="p-2.5 border border-border">Converting native data (object/struct) into a common standard format to send or store.</td></tr>
              <tr><td className="p-2.5 border border-border font-medium">Deserialization</td><td className="p-2.5 border border-border">The reverse, parsing the common format back into native data types.</td></tr>
              <tr><td className="p-2.5 border border-border font-medium">Language-Agnostic</td><td className="p-2.5 border border-border">Works regardless of which programming language each side uses.</td></tr>
              <tr><td className="p-2.5 border border-border font-medium">Domain-Agnostic</td><td className="p-2.5 border border-border">Works regardless of the environment / technology stack on each side.</td></tr>
              <tr><td className="p-2.5 border border-border font-medium">Text-Based Format</td><td className="p-2.5 border border-border">Human-readable serialization (JSON, YAML, XML).</td></tr>
              <tr><td className="p-2.5 border border-border font-medium">Binary Format</td><td className="p-2.5 border border-border">Compact, efficient, non-readable serialization (Protobuf, Avro).</td></tr>
              <tr><td className="p-2.5 border border-border font-medium">JSON</td><td className="p-2.5 border border-border">JavaScript Object Notation; the ~80% choice for HTTP REST.</td></tr>
              <tr><td className="p-2.5 border border-border font-medium">Application Layer</td><td className="p-2.5 border border-border">The top OSI layer where backend engineers work with JSON.</td></tr>
            </tbody>
          </table>
        </div>

        <Callout type="tip" title="Serialization Summary">
          Two machines with incompatible native data types agree on a common format (JSON). Each serializes its data into that format before sending and deserializes it back after receiving, making communication language- and domain-agnostic.
        </Callout>
      </>
      ) :
    </>
  );
}
