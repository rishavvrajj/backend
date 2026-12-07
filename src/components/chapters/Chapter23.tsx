import { Callout } from "@/components/Callout";
import { CodeBlock } from "@/components/CodeBlock";

export function Chapter23() {
  return (
    <>
      <div className="space-y-2 mb-6">
        <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 23 / Production</span>
        <h2 id="message-brokers-and-kafka" className="text-3xl font-serif font-bold text-foreground">
          Message Brokers & Kafka: Commit Logs, Partitioning & Event-Driven Architecture
        </h2>
      </div>

      <p>
        Synchronous HTTP request-response architectures tightly couple services. If a downstream microservice experiences latency or outage, the upstream caller blocks, failing catastrophically. <strong>Event-driven architectures</strong> decouple services by introducing asynchronous message brokers.
      </p>

      <p>
        Among distributed message streaming platforms, <strong>Apache Kafka</strong> stands as the gold standard for high-throughput, fault-tolerant event streaming. This chapter explores Kafka's immutable commit log architecture, partition distribution, consumer groups, delivery semantics, and the Transactional Outbox pattern.
      </p>

      <div className="my-6 p-6 rounded-xl bg-card border border-border shadow-sm font-mono text-xs space-y-2">
        <div className="text-primary font-bold">KAFKA ARCHITECTURE PRIMITIVES</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-foreground/80">
          <div><strong>Commit Log:</strong> Immutable, append-only disk-backed ordered sequence of messages.</div>
          <div><strong>Partitions:</strong> Horizontal shards of a topic allowing parallel consumer throughput.</div>
          <div><strong>Consumer Groups:</strong> Load balancing message consumption across multiple worker nodes.</div>
          <div><strong>Offsets:</strong> Monotonically increasing integer tracking consumer read progress.</div>
        </div>
      </div>

      <h3 id="apache-kafka-architecture-commit-logs-and-partitions" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        1. Apache Kafka Architecture: Commit Logs & Partitions
      </h3>
      <p>
        Unlike traditional message queues (RabbitMQ) that delete messages upon acknowledgment, Kafka stores messages in durable, append-only <strong>commit logs</strong> on disk. A topic is split into multiple <strong>partitions</strong> distributed across cluster brokers. Each message within a partition is assigned a sequential ID called an <strong>offset</strong>.
      </p>

      <h3 id="consumer-groups-and-offset-management" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        2. Consumer Groups & Offset Management
      </h3>
      <p>
        Consumers read data from partitions as part of a <strong>consumer group</strong>. Kafka guarantees that each partition in a topic is consumed by exactly one consumer within a given consumer group, enabling seamless horizontal scaling. If a consumer crashes, Kafka triggers a <strong>rebalance</strong>, reassigning partitions to surviving consumers.
      </p>

      <h3 id="delivery-semantics" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        3. Message Delivery Semantics
      </h3>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85">
        <li><strong>At-Most-Once:</strong> Offsets are committed before processing. If the consumer crashes during processing, messages are lost.</li>
        <li><strong>At-Least-Once:</strong> Offsets are committed after processing completes. If the consumer crashes before committing, messages are redelivered (requires idempotent consumer logic).</li>
        <li><strong>Exactly-Once (EOS):</strong> Achieved via Kafka transactions and idempotent producers, ensuring messages are processed precisely once without duplication.</li>
      </ul>

      <h3 id="production-implementations-go-and-python" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        4. Production Implementations: Kafka Producers in Go and Python
      </h3>
      <p>
        Below are idiomatic Kafka producer snippets in Go and Python.
      </p>

      <CodeBlock
        language="go"
        filename="kafka_producer.go"
        code={`package main

import (
	"context"
	"fmt"
	"log/slog"
	"github.com/segmentio/kafka-go"
)

func ProduceEvent(ctx context.Context, brokerAddr, topic string, key, value []byte) error {
	writer := &kafka.Writer{
		Addr:     kafka.TCP(brokerAddr),
		Topic:    topic,
		Balancer: &kafka.LeastBytes{},
	}
	defer writer.Close()

	err := writer.WriteMessages(ctx, kafka.Message{
		Key:   key,
		Value: value,
	})
	if err != nil {
		return fmt.Errorf("failed to write message to kafka: %w", err)
	}
	slog.Info("Successfully published event to Kafka", slog.String("topic", topic))
	return nil
}`}
      />

      <p className="mt-4">
        Python Kafka consumer using `kafka-python`:
      </p>

      <CodeBlock
        language="python"
        filename="kafka_consumer.py"
        code={`from kafka import KafkaConsumer
import json

consumer = KafkaConsumer(
    'user-events',
    bootstrap_servers=['localhost:9092'],
    auto_offset_reset='earliest',
    enable_auto_commit=True,
    group_id='analytics-service-group',
    value_deserializer=lambda m: json.loads(m.decode('utf-8'))
)

def consume_events():
    for message in consumer:
        event = message.value
        print(f"Received event: {event['type']} for user {event['user_id']}")
        # Process event business logic idempotently`}
      />

      <h3 id="security-considerations" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        5. Security Considerations
      </h3>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85">
        <li><strong>SASL/SSL Authentication & Encryption:</strong> Never expose plaintext Kafka brokers to public networks. Enforce TLS encryption for wire transport and SASL/SCRAM or mTLS authentication.</li>
      </ul>

      <h3 id="performance-trade-offs" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        6. Performance Trade-offs
      </h3>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85">
        <li><strong>Throughput vs Latency:</strong> Kafka batches messages in memory before flushing to disk, maximizing throughput (millions of msgs/sec) at the cost of slight message publication latency.</li>
      </ul>

      <h3 id="failure-modes-and-mitigation" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        7. Failure Modes & Mitigation
      </h3>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85">
        <li><strong>Poison Pill Messages:</strong> A malformed message causes consumer crashes repeatedly in an endless loop. <em>Mitigation:</em> Catch parsing errors, route poisoned messages to a Dead-Letter Queue (DLQ), and commit the offset to continue processing.</li>
      </ul>

      <h3 id="testing-strategies" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        8. Testing Strategies
      </h3>
      <p>
        Use Testcontainers to spin up ephemeral Kafka brokers during integration testing, validating that event producers correctly publish messages and consumers process them end-to-end.
      </p>

      <h3 id="practical-production-guidance" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        9. Practical Production Guidance
      </h3>
      <Callout type="tip" title="Kafka Production Checklist">
        <ul className="list-disc pl-5 space-y-1 text-xs">
          <li>Set topic replication factor to at least 3 for high availability across cluster broker failures.</li>
          <li>Implement idempotent consumer handlers to gracefully handle at-least-once message redeliveries.</li>
        </ul>
      </Callout>

      <h3 id="glossary" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        10. Glossary
      </h3>
      <dl className="space-y-2 text-sm">
        <div>
          <dt className="font-semibold text-foreground">Commit Log</dt>
          <dd className="text-foreground/80">An immutable, append-only ordered data structure storing event streams on disk.</dd>
        </div>
        <div>
          <dt className="font-semibold text-foreground">Consumer Group</dt>
          <dd className="text-foreground/80">A set of consumer instances cooperating to consume messages from a topic across partitions.</dd>
        </div>
        <div>
          <dt className="font-semibold text-foreground">Offset</dt>
          <dd className="text-foreground/80">A sequential integer assigned to each message within a Kafka partition.</dd>
        </div>
      </dl>

      <h3 id="review-questions" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        11. Review Questions
      </h3>
      <ol className="list-decimal pl-6 space-y-2 text-foreground/85 text-sm">
        <li>How does Kafka's append-only commit log architecture differ from traditional message queues like RabbitMQ?</li>
        <li>What is the role of consumer groups and partitions in scaling event consumption horizontally?</li>
        <li>Explain the difference between At-Least-Once and Exactly-Once delivery semantics in distributed messaging.</li>
        <li>How does the Transactional Outbox pattern solve dual-write consistency problems between databases and message brokers?</li>
        <li>What is a poison pill message, and how do Dead-Letter Queues (DLQs) mitigate them?</li>
      </ol>

      <h3 id="references" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        12. References & Citations
      </h3>
      <ul className="list-disc pl-6 space-y-2 text-foreground/85 text-sm">
        <li>Kafka: The Definitive Guide (Neha Narkhede, Gwen Shapira, and Todd Palino).</li>
        <li>Apache Kafka Official Architecture Documentation (kafka.apache.org).</li>
        <li>Designing Data-Intensive Applications (Martin Kleppmann).</li>
      </ul>
    </>
  );
}
