import { useEffect, useMemo, useSyncExternalStore } from 'react'
import { SettingsForm, SettingsFormModel, SettingsValueField, settingsNumberField } from '@deepseek-ai/dsh-client-ui-primitives/client'
import type { ConfigForm } from '@deepseek-ai/dsh-client-ui-settings/client'
import type { ContextPolicyConfig } from './context-policy.js'

export function ContextSettings({ scope, ru }: { scope: ConfigForm<ContextPolicyConfig>; ru: boolean }) {
  const form = useMemo(() => new SettingsFormModel(scope, [settingsNumberField('idleMinutes'), settingsNumberField('minHistoryTokens')]), [scope])
  const store = useMemo(() => form.bind(() => ({ ...form.shell(), idleMinutes: form.field('idleMinutes'), minHistoryTokens: form.field('minHistoryTokens') })), [form])
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot)
  useEffect(() => () => form.dispose(), [form])
  const actions = form.actions()
  return <SettingsForm state={state} onSave={actions.save} onDiscard={actions.discard} labels={{
    unavailable: ru ? 'Компонент политики контекста недоступен.' : 'Context policy component is unavailable.',
    readOnly: ru ? 'Настройки доступны только для чтения.' : 'Settings are read-only.',
    saveFailed: ru ? 'Настройки не сохранены. Проверь значения и повтори.' : 'Settings were not saved. Check the values and retry.',
    save: ru ? 'Сохранить' : 'Save', saving: ru ? 'Сохранение…' : 'Saving…',
  }}>
    {(['idleMinutes', 'minHistoryTokens'] as const).map(field => <SettingsValueField key={field}
      id={`codex-${field}`} numeric disabled={!state.writable}
      label={field === 'idleMinutes' ? (ru ? 'Сжимать после простоя, минут' : 'Compact after idle minutes') : (ru ? 'Минимальный объём истории, токенов' : 'Minimum history tokens')}
      hint={field === 'idleMinutes' ? (ru ? 'По умолчанию выключено. 0 отключает сжатие по времени. Проверяется перед продолжением диалога.' : 'Idle compaction is off by default. Set 0 to disable it. Checked before continuing a conversation.') : (ru ? 'Короткие диалоги не сжимаются. Это оценка объёма, а не счёт за использование.' : 'Short conversations are skipped. This is a size estimate, not a usage bill.')}
      overriddenLabel={ru ? 'Изменено' : 'Overridden'} resetLabel={ru ? 'По умолчанию' : 'Reset to default'} invalidLabel={ru ? 'Введи число' : 'Enter a number'}
      {...state[field]} onEdit={text => actions.edit(field, text)} onReset={() => actions.resetField(field)} />)}
  </SettingsForm>
}
