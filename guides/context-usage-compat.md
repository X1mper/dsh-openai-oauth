# Context pressure and compaction in 0.10.0

## One meter for Harness 0.3.0-rc.4

The bundle disables the stock `token-meter` entry and registers one subclass through `dsh-openai-oauth/token-meter`. The host continues to own node prices, image pricing, accounting projections and service disposal. Other providers use the inherited meter. A custom meter already registered in your profile needs a single owner before enabling this bundle.

For Codex routes the host's `ctx.tokenMeter.measure()` reads the last validated input and output sample. Aggregate deltas, cache counters and reasoning stay in the original event for billing. The host's `contextPressure()` prompt field excludes output. The Codex composer indicator reads a separate measured projection. Consumers reading raw usage directly may still see the full sum.

After a replacement, failed attempt, interruption or route change, the engine needs a price for replay. It uses Harness surface and tool prices with an `estimated` baseline. The composer continues to show only validated provider samples. A native compaction retires counters around that request. Fresh counters after a tool reply are valid even if Codex keeps the same turn ID. Unmeasured live steps do not fall back to billed totals.

## Choose a single engine per preset

The bundle provides metering without installing an extra compaction engine. Keep the existing backend, or use a compatible separate plugin such as [Weave](https://github.com/NightFrost42/dsh-compaction-weave). Replace any explicit `dsh-openai-oauth/compaction` entry before enabling another engine. Avoid multiple idle policies. Idle compaction in this bundle defaults to off.

The optional `dsh-openai-oauth/compaction` backend continues to support an absolute `thresholdTokens` cap. Configure it only in the preset's existing compaction group. Other engines own their thresholds, retries and retention rules. A single compaction request creates one tool-free auxiliary Codex turn. The adapter returns transport overflow above 1,000,000 UTF-16 code units. A long history can require several engine requests. Native Codex server compaction is independent.

## Account routes and compatibility

The rc.4 account endpoint uses required host authentication and accepts the owner principal. Local requests pass the loopback and origin checks. Remote controls require a profile-specific trusted service named by `codex-account.config.remoteAccessService` that implements `accepts(request): boolean`. This optional integration is specific to the deployment. Missing service or rejected access denies remote controls.

## Verification and rollback

Run `npm test` with Node 24.9 or later. To audit a decompressed v4 session offline, pipe JSONL to `node scripts/audit-compactions.mjs` in the source checkout. It prints only counters, event positions and durations. It never writes to the original session.

Back up the profile before upgrading. To roll back, restore the previous plugin archive and its matching profile and Harness version together, then restart between turns. Existing usage records remain intact.

## Shared tools

Search and images remain available across providers. Codex fetch is global, not route-aware. For strict isolation use this profile overlay:

```yaml
- id: web
  config:
    searchProvider: openai-codex
    fetchProvider: http
- id: codex-web-fetch
  disabled: true
```

## Dynamic tool permission boundary (0.7.0)

Native environment tools remain disabled with `environments: []`. Conversation turns use the app-server `externalSandbox` policy because tools execute in Harness, which owns file/network access and approvals. This avoids advertising an unrelated native read-only sandbox as a restriction on Harness writes. Actual Harness denials remain errors and are not bypassed. Auxiliary image/search/fetch backends retain their separate policies.

The adapter capability revision invalidates old provider replay checkpoints once, rebuilding from canonical Harness messages instead of resuming a thread with obsolete instructions. Existing chats are preserved.

Native MCP discovery names are aliased alongside `mcp__` names; otherwise Codex silently drops duplicate dynamic registrations. Native multi-agent and multi-agent v2 are disabled so delegation stays in Harness.

Live probes: `scripts/permission-smoke.mjs`, `scripts/harness-permission-smoke.mjs`, `scripts/resource-tools-smoke.mjs` and `scripts/lifecycle-smoke.mjs`. They require an existing Codex login and consume quota. The Harness permission probe uses only an isolated temporary workspace.
