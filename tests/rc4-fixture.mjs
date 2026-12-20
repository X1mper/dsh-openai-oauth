import { Context } from '@deepseek-ai/cordis'
import { buildSessionHeader, checkSessionLog } from '@deepseek-ai/dsh-session'
import { ArraySessionData, SessionDataService } from '@deepseek-ai/dsh-session-data'
import { Session, SessionStore } from '@deepseek-ai/dsh-session-store'
export const sessionCtx = new Context()
const service = new SessionDataService(sessionCtx)
new SessionStore(sessionCtx)
await new Promise(resolve => setImmediate(resolve))
export function createSession(id, events = [], mode = 'create') {
  const header = buildSessionHeader(id, {cwd:process.cwd()})
  const log = checkSessionLog(id, header, events, 0, 'detached')
  return Session.fromData(new ArraySessionData(log, service), {mode})
}
export function engineContext() {
  const ctx = new Context()
  ctx.provide('sessionProjections', { register: async () => {} })
  return ctx
}
