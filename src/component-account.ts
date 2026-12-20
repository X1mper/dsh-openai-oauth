import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-host-webserver'
import z from '@deepseek-ai/schemastery'
import './runtime.js'
import { handleAccountsRequest } from './accounts-http.js'
import { handleOAuthRequest, json, trusted, type RequestGate } from './oauth-http.js'
export const name = 'codex-account'
export const inject = ['codexRuntime', 'webServer']
export const Config = z.object({ remoteAccessService: z.string() })
export function apply(ctx: Context, config: { remoteAccessService?: string } = {}): void {
  // rc.4 authenticates before invoking the handler. Remote access additionally
  // requires a trusted profile service to validate the current request.
  const gate: RequestGate = req => {
    if (req.headers['sec-fetch-site'] === 'cross-site') return 403
    if (trusted(req)) return undefined
    if (!config.remoteAccessService) return 403
    const gateway = ctx.get(config.remoteAccessService) as { accepts(request: typeof req): boolean } | undefined
    return gateway?.accepts?.(req) === true ? undefined : 403
  }
  ctx.effect(() => ctx.webServer.register({
    kind: 'prefix', path: '/api/codex-oauth', auth: 'required',
    handler: (req, res, peer) => {
      if (peer?.principal?.kind !== 'owner') return json(res, 403, {error:'Owner access required'})
      const path = new URL(req.url ?? '/', 'http://localhost').pathname
      return path === '/api/codex-oauth/accounts' || path.startsWith('/api/codex-oauth/accounts/')
        ? handleAccountsRequest(ctx.codexRuntime, req, res, gate)
        : handleOAuthRequest(ctx.codexRuntime.server, req, res, gate)
    },
  }), 'codex-account.route')
}
export default { name, inject, Config, apply }
