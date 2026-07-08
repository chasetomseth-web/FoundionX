import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Disable workerd condition for pg - pg relies on dynamic runtime detection for pg-cloudflare
// and doesn't have a "workerd" export condition in package.json.
// With nodejs_compat flag, pg will use standard net/tls modules at runtime.
const baseConfig = defineCloudflareConfig({
  cloudflare: {
    useWorkerdCondition: true,
  },
  // Override defaults to ensure proper configuration
  default: {
    override: {
      wrapper: "cloudflare-node",
      converter: "edge",
      incrementalCache: "dummy",
      tagCache: "dummy",
      queue: "direct",
    },
  },
});

export default {
  ...baseConfig,
  buildCommand: "next build",
};
