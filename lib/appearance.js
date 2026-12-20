import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useSyncExternalStore } from 'react';
const key = 'dsh-openai-oauth.appearance.v1';
function read() {
    try {
        return localStorage.getItem(key) === 'compact' ? 'compact' : 'original';
    }
    catch {
        return 'original';
    }
}
function subscribe(listener) {
    window.addEventListener('storage', listener);
    window.addEventListener(key, listener);
    return () => {
        window.removeEventListener('storage', listener);
        window.removeEventListener(key, listener);
    };
}
export function useAppearance() {
    return useSyncExternalStore(subscribe, read, () => 'original');
}
export function Appearance({ ru }) {
    const appearance = useAppearance();
    return _jsxs("label", { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 14 }, children: [ru ? 'Индикатор у поля ввода' : 'Composer indicator', _jsxs("select", { value: appearance, onChange: event => {
                    localStorage.setItem(key, event.target.value);
                    window.dispatchEvent(new Event(key));
                }, style: { background: 'transparent', color: 'inherit', border: '1px solid var(--dsw-alias-border-l2)', borderRadius: 7, padding: '6px 10px' }, children: [_jsx("option", { value: "original", children: ru ? 'Codex · квоты и контекст' : 'Codex · limits and context' }), _jsx("option", { value: "compact", children: ru ? 'Компактный · только контекст' : 'Compact · context only' })] })] });
}
