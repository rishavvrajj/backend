import { Callout } from "@/components/Callout";
import { CodeBlock } from "@/components/CodeBlock";

export function Chapter14() {
  return (
    <>
      <div className="space-y-2 mb-6">
        <span className="text-xs font-mono tracking-wider uppercase text-primary/80 font-semibold">Chapter 14 / Architecture & Ops</span>
        <h2 id="configuration-management" className="text-3xl font-serif font-bold text-foreground">
          Configuration Management: The DNA of Your Application
        </h2>
      </div>

      <p>
        A first-principles walkthrough of how the same application code behaves differently across environments without ever touching the codebase. Covering the full scope of configuration (beyond just secrets), storage sources (env vars, YAML, cloud secrets managers), environment-specific priorities, and why failing fast with strict validation at boot is non-negotiable.
      </p>

      <div className="my-6 p-6 rounded-xl bg-card border border-border shadow-sm font-mono text-xs space-y-2">
        <div className="text-primary font-bold">THE FULL SCOPE OF CONFIG</div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-foreground/80">
          <div><strong>App Settings:</strong> ports, log levels, connection pool sizes, timeouts</div>
          <div><strong>External Services:</strong> DB connection strings, Stripe and Clerk API keys</div>
          <div><strong>Feature Flags:</strong> dynamic rollbacks, regional A/B testing rollouts</div>
        </div>
      </div>

      <h3 id="what-is-config-management" className="text-xl font-serif font-bold text-foreground pt-4 mb-2">
        1. What is Configuration Management? (The DNA Analogy)
      </h3>
      <p>
        Configuration is the DNA of your application. It decides how your code runs in different environments. A common misconception is that config management is only about secrets and database URLs. In reality, it covers bootstrap sequences, external service integrations, log destinations, metrics endpoints, and feature flags.
      </p>

      <CodeBlock
        language="python"
        filename="config_validator.py"
        code={`from enum import Enum
from pydantic import Field, computed_field
from pydantic_settings import BaseSettings, SettingsConfigDict
from functools import lru_cache

class Environment(str, Enum):
    DEVELOPMENT = "development"
    PRODUCTION = "production"

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", case_sensitive=False)

    port: int = Field(default=8080, ge=1, le=65535)
    app_env: Environment = Environment.DEVELOPMENT

    # Mandatory secrets / DB config (fails at startup if missing)
    db_host: str
    db_password: str
    stripe_api_key: str

    @computed_field
    @property
    def database_url(self) -> str:
        return f"postgresql://postgres:{self.db_password}@{self.db_host}:5432/app"

@lru_cache
def get_settings() -> Settings:
    # Construction triggers validation: fails loudly at boot!
    return Settings()`}
      />

      <Callout type="tip" title="Configuration Summary">
        Configuration management controls application behavior across environments without changing code. Store secrets securely in cloud secret managers, structure non-secret settings in YAML, and always validate your configuration schema loudly at boot to prevent silent production failures.
      </Callout>
    </>
  );
}
