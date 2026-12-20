window.__ModuleLoader__.load({
	id: "dsh-openai-oauth",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let react_jsx_runtime = require("react/jsx-runtime");
		let _deepseek_ai_dsh_client_ui_primitives_client = require("@deepseek-ai/dsh-client-ui-primitives/client");
		// src/appearance.tsx
		const key = "dsh-openai-oauth.appearance.v1";
		function read() {
			try {
				return localStorage.getItem(key) === "compact" ? "compact" : "original";
			} catch {
				return "original";
			}
		}
		function subscribe(listener) {
			window.addEventListener("storage", listener);
			window.addEventListener(key, listener);
			return () => {
				window.removeEventListener("storage", listener);
				window.removeEventListener(key, listener);
			};
		}
		function useAppearance() {
			return (0, react.useSyncExternalStore)(subscribe, read, () => "original");
		}
		function Appearance({ ru }) {
			const appearance = useAppearance();
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
				style: {
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					gap: 12,
					flexWrap: "wrap",
					marginBottom: 14
				},
				children: [ru ? "Индикатор у поля ввода" : "Composer indicator", /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
					value: appearance,
					onChange: (event) => {
						localStorage.setItem(key, event.target.value);
						window.dispatchEvent(new Event(key));
					},
					style: {
						background: "transparent",
						color: "inherit",
						border: "1px solid var(--dsw-alias-border-l2)",
						borderRadius: 7,
						padding: "6px 10px"
					},
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
						value: "original",
						children: ru ? "Codex · квоты и контекст" : "Codex · limits and context"
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
						value: "compact",
						children: ru ? "Компактный · только контекст" : "Compact · context only"
					})]
				})]
			});
		}
		// src/context-settings-discovery.ts
		/** Schemastery wire envelopes reference the root object by uid. Never match nested fields. */
		function hasSettingsFields(schema, fields) {
			if (!schema || typeof schema !== "object") return false;
			const envelope = schema;
			const root = envelope.uid === void 0 ? void 0 : envelope.refs?.[envelope.uid];
			return root?.type === "object" && fields.every((field) => Object.hasOwn(root.dict ?? {}, field));
		}
		function isCodexCapSchema(schema) {
			if (!hasSettingsFields(schema, ["thresholdTokens"])) return false;
			const envelope = schema;
			const fieldId = envelope.refs[envelope.uid]?.dict?.thresholdTokens;
			const field = fieldId === void 0 ? void 0 : envelope.refs[fieldId];
			return field?.type === "number" && field.meta?.description === "Codex pressure compaction token cap";
		}
		function selectSettingsId(items, selected) {
			return items.length === 1 ? items[0]?.ns : items.find((item) => item.ns === selected)?.ns;
		}
		const capField = {
			field: "thresholdTokens",
			format: (value) => typeof value === "number" ? String(value) : "",
			parse: (text) => {
				if (!text.trim()) return { kind: "clear" };
				const value = Number(text);
				return Number.isSafeInteger(value) && value > 0 ? {
					kind: "set",
					value
				} : void 0;
			}
		};
		// src/compaction-settings.tsx
		function CompactionSettings({ scope, ru }) {
			const form = (0, react.useMemo)(() => new _deepseek_ai_dsh_client_ui_primitives_client.SettingsFormModel(scope, [capField]), [scope]);
			const store = (0, react.useMemo)(() => form.bind(() => ({
				...form.shell(),
				cap: form.field("thresholdTokens")
			})), [form]);
			const state = (0, react.useSyncExternalStore)(store.subscribe, store.getSnapshot);
			(0, react.useEffect)(() => () => form.dispose(), [form]);
			const actions = form.actions();
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.SettingsForm, {
				state,
				onSave: actions.save,
				onDiscard: actions.discard,
				labels: {
					save: ru ? "Сохранить" : "Save",
					saving: ru ? "Сохранение…" : "Saving…",
					saveFailed: ru ? "Не удалось сохранить настройки." : "Settings could not be saved.",
					unavailable: ru ? "Компонент недоступен." : "Unavailable",
					readOnly: ru ? "Только чтение." : "Read-only"
				},
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.SettingsValueField, {
					id: "codex-thresholdTokens",
					numeric: true,
					disabled: !state.writable,
					label: ru ? "Порог компактации, токенов" : "Absolute compaction cap, tokens",
					hint: ru ? "Сжатие Codex по объёму контекста. Пустое поле возвращает значение из конфигурации профиля. Безопасный порог может быть ниже указанного; сохраняемый хвост должен быть меньше порога. Совместимость бюджета проверяется при сжатии." : "Optional positive safe integer. Empty restores the base value. Effective budget may be lower; retained tail must be strictly below it. Budget is checked during compaction, not on save.",
					overriddenLabel: ru ? "Изменено" : "Overridden",
					resetLabel: ru ? "По умолчанию" : "Reset to default",
					invalidLabel: ru ? "Введите целое число от 1 до 9 007 199 254 740 991" : "Enter a positive safe integer",
					...state.cap,
					onEdit: (text) => actions.edit("thresholdTokens", text),
					onReset: () => actions.resetField("thresholdTokens")
				})
			});
		}
		// src/context-settings.tsx
		function ContextSettings({ scope, ru }) {
			const form = (0, react.useMemo)(() => new _deepseek_ai_dsh_client_ui_primitives_client.SettingsFormModel(scope, [(0, _deepseek_ai_dsh_client_ui_primitives_client.settingsNumberField)("idleMinutes"), (0, _deepseek_ai_dsh_client_ui_primitives_client.settingsNumberField)("minHistoryTokens")]), [scope]);
			const store = (0, react.useMemo)(() => form.bind(() => ({
				...form.shell(),
				idleMinutes: form.field("idleMinutes"),
				minHistoryTokens: form.field("minHistoryTokens")
			})), [form]);
			const state = (0, react.useSyncExternalStore)(store.subscribe, store.getSnapshot);
			(0, react.useEffect)(() => () => form.dispose(), [form]);
			const actions = form.actions();
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.SettingsForm, {
				state,
				onSave: actions.save,
				onDiscard: actions.discard,
				labels: {
					unavailable: ru ? "Компонент политики контекста недоступен." : "Context policy component is unavailable.",
					readOnly: ru ? "Настройки доступны только для чтения." : "Settings are read-only.",
					saveFailed: ru ? "Настройки не сохранены. Проверь значения и повтори." : "Settings were not saved. Check the values and retry.",
					save: ru ? "Сохранить" : "Save",
					saving: ru ? "Сохранение…" : "Saving…"
				},
				children: ["idleMinutes", "minHistoryTokens"].map((field) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.SettingsValueField, {
					id: `codex-${field}`,
					numeric: true,
					disabled: !state.writable,
					label: field === "idleMinutes" ? ru ? "Сжимать после простоя, минут" : "Compact after idle minutes" : ru ? "Минимальный объём истории, токенов" : "Minimum history tokens",
					hint: field === "idleMinutes" ? ru ? "По умолчанию выключено. 0 отключает сжатие по времени. Проверяется перед продолжением диалога." : "Idle compaction is off by default. Set 0 to disable it. Checked before continuing a conversation." : ru ? "Короткие диалоги не сжимаются. Это оценка объёма, а не счёт за использование." : "Short conversations are skipped. This is a size estimate, not a usage bill.",
					overriddenLabel: ru ? "Изменено" : "Overridden",
					resetLabel: ru ? "По умолчанию" : "Reset to default",
					invalidLabel: ru ? "Введи число" : "Enter a number",
					...state[field],
					onEdit: (text) => actions.edit(field, text),
					onReset: () => actions.resetField(field)
				}, field))
			});
		}
		// src/account-ui.ts
		function accountPath(id, suffix = "") {
			return "/accounts/" + encodeURIComponent(id) + suffix;
		}
		function accountIdForProvider(provider, accounts) {
			if (accounts) return accounts.find((a) => a.provider === provider || a.aliases?.includes(provider ?? ""))?.id;
			if (provider === "openai-codex") return "default";
			return /^openai-codex-([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i.exec(provider ?? "")?.[1];
		}
		function safeAuthUrl(value) {
			if (typeof value !== "string") throw new Error("Codex did not return an authentication URL.");
			const url = new URL(value);
			if (url.protocol !== "https:" || url.username || url.password) throw new Error("Unsafe authentication URL.");
			return url.href;
		}
		// src/codex-route.ts
		/** Browser-safe route recognition only; identity resolution requires the account registry. */
		function isCodexProvider(provider) {
			return typeof provider === "string" && /^openai-codex(?:-[a-z0-9]+)*$/.test(provider);
		}
		// src/context-indicator-client.tsx
		const NS$1 = "codexContext";
		const contextDictionaries = {
			en: {
				label: "Codex context",
				estimate: "estimate",
				sample: "last request",
				unknown: "not available",
				details: "Last measured Codex request, including output. New messages are counted after the next measurement."
			},
			ru: {
				label: "Контекст Codex",
				estimate: "оценка",
				sample: "последний запрос",
				unknown: "нет данных",
				details: "Последний замер Codex с учётом ответа. Новые сообщения учтутся после следующего замера."
			},
			zh: {
				label: "Codex 上下文",
				estimate: "估算",
				sample: "最近请求",
				unknown: "暂无数据",
				details: "上次 Codex 请求的实测值，包含输出。新消息将在下一次测量后计入。"
			}
		};
		function contextForRoute(view, route) {
			return route && isCodexProvider(route.provider) && view?.provider === route.provider && view.model === route.model ? view : null;
		}
		function CodexContextIndicator({ t, useProjection }) {
			const selection = useProjection("modelSelection");
			const raw = useProjection("codexContext");
			const route = selection?.next ?? selection?.lastUsed;
			if (!isCodexProvider(route?.provider)) return null;
			const view = contextForRoute(raw, route);
			const total = view?.source === "contextUsage" ? view.totalTokens : null;
			const capacity = view?.capacity;
			const percent = total != null && capacity != null ? Math.round(total / capacity * 100) : null;
			const amount = total == null ? t("unknown") : total.toLocaleString() + (capacity != null ? " / " + capacity.toLocaleString() : "");
			const source = view?.source === "contextUsage" ? t("sample") : t("estimate");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
				"data-codex-context": "",
				title: t("details"),
				style: {
					display: "inline-flex",
					flexWrap: "wrap",
					alignItems: "center",
					gap: 6,
					fontSize: 12,
					color: "var(--dsw-alias-label-secondary)",
					padding: "4px 8px",
					border: "1px solid var(--dsw-alias-border-l2)",
					borderRadius: 8
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("label") }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [amount, percent === null ? "" : " · " + percent + "%"] }),
					total != null && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						style: { opacity: .75 },
						children: [
							"(",
							source,
							")"
						]
					}),
					percent !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						role: "meter",
						"aria-label": t("label"),
						"aria-valuemin": 0,
						"aria-valuemax": 100,
						"aria-valuenow": Math.min(100, Math.max(0, percent)),
						"aria-valuetext": amount,
						style: {
							display: "inline-block",
							width: 42,
							height: 4,
							background: "var(--dsw-alias-interactive-bg-hover)",
							borderRadius: 3
						},
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { style: {
							display: "block",
							height: "100%",
							width: Math.min(100, Math.max(0, percent)) + "%",
							background: percent >= 90 ? "var(--dsw-alias-state-warn-primary)" : "var(--dsw-alias-label-secondary)",
							borderRadius: 3
						} })
					})
				]
			});
		}
		function applyContextIndicator(ctx) {
			const locale = ctx.locale;
			for (const [lang, dict] of Object.entries(contextDictionaries)) ctx.effect(() => locale.register(NS$1, lang, dict), "codex-context.locale." + lang);
		}
		// src/limits-client.tsx
		const NS = "codexUsageLimits";
		const dictionaries = {
			en: {
				used: "{percent}% used",
				hours: "{count}h",
				days: "{count}d",
				minutes: "{count}m",
				primary: "Primary window",
				secondary: "Secondary window",
				reset: "Resets: {time}",
				loading: "ChatGPT limits: loading…",
				unavailable: "ChatGPT limits unavailable",
				empty: "ChatGPT limits not reported",
				remaining: "{percent}% remaining",
				duration: "Window duration: {time}",
				unknown: "Not reported",
				updated: "Last fetched: {time}",
				refresh: "Refresh",
				explanation: "ChatGPT usage quota, not a token counter. Only reported windows are shown.",
				untilReset: "Time until reset: {time}",
				seconds: "{count}s"
			},
			ru: {
				used: "{percent}% использовано",
				hours: "{count} ч",
				days: "{count} д",
				minutes: "{count} мин",
				primary: "Основной лимит",
				secondary: "Дополнительный лимит",
				reset: "Сброс: {time}",
				loading: "Лимиты ChatGPT: загрузка…",
				unavailable: "Лимиты ChatGPT недоступны",
				empty: "ChatGPT не сообщил лимиты",
				remaining: "{percent}% осталось",
				duration: "Длительность окна: {time}",
				unknown: "Не сообщено",
				updated: "Последнее получение: {time}",
				refresh: "Обновить",
				explanation: "Квота использования ChatGPT, а не счётчик токенов. Показаны только сообщённые окна.",
				untilReset: "До сброса: {time}",
				seconds: "{count} с"
			},
			zh: {
				used: "已使用 {percent}%",
				hours: "{count}小时",
				days: "{count}天",
				minutes: "{count}分钟",
				primary: "主要窗口",
				secondary: "次要窗口",
				reset: "重置时间：{time}",
				loading: "ChatGPT 配额加载中…",
				unavailable: "ChatGPT 配额不可用",
				empty: "ChatGPT 未提供配额",
				remaining: "剩余 {percent}%",
				duration: "窗口时长：{time}",
				unknown: "未提供",
				updated: "上次获取：{time}",
				refresh: "刷新",
				explanation: "这是 ChatGPT 使用配额，不是令牌计数器。仅显示服务报告的窗口。",
				untilReset: "距重置：{time}",
				seconds: "{count}秒"
			}
		};
		function windowLabel(row, t) {
			const minutes = row.windowDurationMins;
			if (minutes === null) return t(row.window);
			if (minutes % 1440 === 0) return t("days", { count: minutes / 1440 });
			if (minutes % 60 === 0) return t("hours", { count: minutes / 60 });
			return t("minutes", { count: minutes });
		}
		function CodexLimits({ t, useProjection }) {
			const selection = useProjection("modelSelection");
			const provider = (selection?.next ?? selection?.lastUsed)?.provider;
			const [accounts, setAccounts] = (0, react.useState)();
			(0, react.useEffect)(() => {
				const controller = new AbortController();
				const refresh = async () => {
					try {
						const response = await fetch("/api/codex-oauth/accounts", {
							credentials: "same-origin",
							signal: controller.signal
						});
						if (!response.ok) throw new Error("Accounts unavailable");
						const data = await response.json();
						if (!controller.signal.aborted && Array.isArray(data.accounts)) setAccounts(data.accounts);
					} catch {}
				};
				refresh();
				const timer = window.setInterval(() => {
					refresh();
				}, 3e4);
				return () => {
					controller.abort();
					window.clearInterval(timer);
				};
			}, [provider]);
			const accountId = accountIdForProvider(provider, accounts);
			return accountId ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CodexLimitsPolling, {
				accountId,
				provider,
				t,
				useProjection
			}, accountId) : null;
		}
		function CodexLimitsPolling({ t, useProjection, accountId, provider }) {
			const [snapshot, setSnapshot] = (0, react.useState)();
			const [failed, setFailed] = (0, react.useState)(false);
			const [open, setOpen] = (0, react.useState)(false);
			const panelRef = (0, react.useRef)(null);
			const triggerRef = (0, react.useRef)(null);
			const panelId = (0, react.useId)();
			(0, react.useEffect)(() => {
				if (!open) return;
				const close = () => {
					panelRef.current?.hidePopover();
					setOpen(false);
				};
				const panel = panelRef.current;
				const sync = () => setOpen(panel?.matches(":popover-open") ?? false);
				panel?.addEventListener("toggle", sync);
				window.addEventListener("resize", close);
				return () => {
					window.removeEventListener("resize", close);
					panel?.removeEventListener("toggle", sync);
				};
			}, [open]);
			const [updatedAt, setUpdatedAt] = (0, react.useState)();
			const [refreshKey, setRefreshKey] = (0, react.useState)(0);
			const [refreshing, setRefreshing] = (0, react.useState)(false);
			const [now, setNow] = (0, react.useState)(Date.now());
			(0, react.useEffect)(() => {
				const timer = window.setInterval(() => setNow(Date.now()), 1e3);
				return () => window.clearInterval(timer);
			}, []);
			(0, react.useEffect)(() => {
				const controller = new AbortController();
				let busy = false;
				const refresh = async () => {
					if (busy || document.hidden) return;
					busy = true;
					setRefreshing(true);
					try {
						const response = await fetch("/api/codex-oauth" + accountPath(accountId, "/limits"), {
							credentials: "same-origin",
							headers: { accept: "application/json" },
							signal: AbortSignal.any([controller.signal, AbortSignal.timeout(15e3)])
						});
						if (!response.ok) throw new Error("Limits unavailable");
						const next = await response.json();
						if (!Array.isArray(next.windows)) throw new Error("Invalid limits");
						if (!controller.signal.aborted) {
							setSnapshot(next);
							setFailed(false);
							setUpdatedAt(Date.now());
							setNow(Date.now());
						}
					} catch {
						if (!controller.signal.aborted) {
							setSnapshot(void 0);
							setFailed(true);
						}
					} finally {
						busy = false;
						if (!controller.signal.aborted) setRefreshing(false);
					}
				};
				refresh();
				const timer = window.setInterval(() => {
					refresh();
				}, 3e4);
				const visible = () => {
					if (!document.hidden) refresh();
				};
				document.addEventListener("visibilitychange", visible);
				return () => {
					controller.abort();
					window.clearInterval(timer);
					document.removeEventListener("visibilitychange", visible);
				};
			}, [refreshKey]);
			const rows = snapshot?.windows ?? [];
			const appearance = useAppearance();
			const selection = useProjection("modelSelection");
			const view = contextForRoute(useProjection("codexContext"), selection?.next ?? selection?.lastUsed);
			const occupancy = view?.source === "contextUsage" && view.totalTokens != null && view.capacity ? Math.round(view.totalTokens * 100 / view.capacity) : null;
			const status = t(failed ? "unavailable" : snapshot === void 0 ? "loading" : "empty");
			const percent = (value) => new Intl.NumberFormat(void 0, { maximumFractionDigits: 1 }).format(value);
			const remainingTime = (reset) => {
				const seconds = Math.max(0, Math.ceil(reset - now / 1e3));
				return [
					t("days", { count: Math.floor(seconds / 86400) }),
					t("hours", { count: Math.floor(seconds / 3600) % 24 }),
					t("minutes", { count: Math.floor(seconds / 60) % 60 }),
					t("seconds", { count: seconds % 60 })
				].join(" ");
			};
			const icon = /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				width: "14",
				height: "14",
				viewBox: "0 0 24 24",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "1.6",
				"aria-hidden": "true",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					d: "M4 16a9 9 0 1 1 16 0M12 12l4-4",
					strokeLinecap: "round"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
					cx: "12",
					cy: "12",
					r: "2"
				})]
			});
			const toggle = () => {
				const panel = panelRef.current;
				const trigger = triggerRef.current;
				if (!panel || !trigger) return;
				if (open) {
					panel.hidePopover();
					setOpen(false);
					return;
				}
				panel.showPopover();
				const anchor = trigger.getBoundingClientRect();
				const box = panel.getBoundingClientRect();
				panel.style.left = `${Math.max(12, Math.min(anchor.left, window.innerWidth - box.width - 12))}px`;
				panel.style.top = `${Math.max(12, anchor.top - box.height - 8)}px`;
				setOpen(true);
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
				"data-measured": occupancy !== null,
				"data-codex-limits": rows.length ? "windows" : "status",
				style: {
					display: "inline-flex",
					minWidth: 0
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("style", { children: `
      /* rc.4 composer, only while a measured replacement is present. */
      [data-composer-dock]:has([data-codex-limits][data-measured=true]) > span[style*="--dsh-context-"]:has(button[aria-haspopup=dialog]) { display:none }
      .codex-quota-pill{box-sizing:border-box;display:inline-flex;align-items:center;gap:6px;max-width:100%;border:0;border-radius:var(--dsw-radius-sm,6px);padding:1px 8px;background:transparent;color:var(--dsw-alias-label-tertiary);font:inherit;font-size:12px;line-height:20px;font-variant-numeric:tabular-nums;cursor:pointer;white-space:nowrap}
      .codex-quota-pill:hover,.codex-quota-pill[aria-expanded=true]{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary)}
      .codex-quota-pill:focus-visible,.codex-quota-refresh:focus-visible{outline:2px solid var(--dsw-alias-label-secondary);outline-offset:2px}
      .codex-quota-panel{position:fixed;inset:auto;margin:0;box-sizing:border-box;width:360px;max-width:calc(100vw - 24px);max-height:calc(100dvh - 24px);overflow:auto;border:0;border-radius:var(--dsw-radius-lg,12px);padding:16px;background:var(--dsw-specific-menu);backdrop-filter:var(--dsw-menu-backdrop-filter);--dsw-elevation-stroke-color:var(--dsw-alias-border-l1);box-shadow:var(--dsw-elevation-prominent);color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px;font-variant-numeric:tabular-nums}
      .codex-quota-refresh{border:0;border-radius:var(--dsw-radius-sm,6px);background:var(--dsw-alias-interactive-bg-hover);color:inherit;padding:4px 8px;font:inherit;cursor:pointer}
      .codex-quota-refresh:disabled{opacity:.5;cursor:wait}
    ` }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
						ref: triggerRef,
						className: "codex-quota-pill",
						type: "button",
						"aria-haspopup": "dialog",
						"aria-expanded": open,
						"aria-controls": panelId,
						onClick: toggle,
						title: rows.length ? t("explanation") : status,
						children: [
							icon,
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								title: provider,
								children: ["Codex", accountId === "default" ? "" : " · " + provider]
							}),
							occupancy !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								"data-codex-occupancy": "",
								title: t("label") + " · " + t("sample"),
								children: [
									appearance === "original" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: "◔ "
									}),
									occupancy,
									"%"
								]
							}),
							appearance === "original" && rows.map((row) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								title: windowLabel(row, t),
								style: { color: row.usedPercent >= 90 ? "var(--dsw-alias-state-warn-primary)" : "inherit" },
								children: [percent(row.usedPercent), "%"]
							}, `${row.id}:${row.window}`)),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
								width: "10",
								height: "10",
								viewBox: "0 0 16 16",
								fill: "none",
								stroke: "currentColor",
								"aria-hidden": "true",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: open ? "m4 10 4-4 4 4" : "m4 6 4 4 4-4" })
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						ref: panelRef,
						id: panelId,
						popover: "auto",
						role: "dialog",
						"aria-label": "ChatGPT",
						className: "codex-quota-panel",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: {
									display: "flex",
									alignItems: "center",
									justifyContent: "space-between",
									gap: 16,
									paddingBottom: 10,
									borderBottom: "0.5px solid var(--dsw-alias-border-l2)"
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("strong", {
									style: {
										display: "inline-flex",
										alignItems: "center",
										gap: 6,
										color: "var(--dsw-alias-label-primary)",
										fontWeight: 500
									},
									children: [icon, " ChatGPT"]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									className: "codex-quota-refresh",
									type: "button",
									disabled: refreshing,
									onClick: () => setRefreshKey((value) => value + 1),
									children: t("refresh")
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(CodexContextIndicator, {
								useProjection,
								t: (key) => t(key === "unknown" ? "unknownContext" : key)
							}),
							!rows.length && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								role: "status",
								children: status
							}),
							rows.map((row) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
								"data-codex-limit-window": row.window,
								style: {
									padding: "12px 0",
									borderBottom: "0.5px solid var(--dsw-alias-border-l2)"
								},
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										style: {
											display: "flex",
											justifyContent: "space-between",
											gap: 12,
											marginBottom: 8
										},
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
											style: {
												color: "var(--dsw-alias-label-primary)",
												fontWeight: 500
											},
											children: [
												row.name,
												" · ",
												windowLabel(row, t)
											]
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											style: { color: row.usedPercent >= 90 ? "var(--dsw-alias-state-warn-primary)" : "inherit" },
											children: t("used", { percent: percent(row.usedPercent) })
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										role: "progressbar",
										"aria-label": row.name + " · " + windowLabel(row, t),
										"aria-valuemin": 0,
										"aria-valuemax": 100,
										"aria-valuenow": Math.max(0, Math.min(100, row.usedPercent)),
										style: {
											height: 4,
											borderRadius: 4,
											background: "var(--dsw-alias-interactive-bg-hover)",
											overflow: "hidden",
											marginBottom: 8
										},
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { style: {
											height: "100%",
											width: `${Math.max(0, Math.min(100, row.usedPercent))}%`,
											borderRadius: "inherit",
											background: row.usedPercent >= 90 ? "var(--dsw-alias-state-warn-primary)" : "var(--dsw-alias-label-secondary)"
										} })
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: t("remaining", { percent: percent(Math.max(0, 100 - row.usedPercent)) }) }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: t("duration", { time: row.windowDurationMins === null ? t("unknown") : windowLabel(row, t) }) }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: t("reset", { time: row.resetsAt === null ? t("unknown") : (/* @__PURE__ */ new Date(row.resetsAt * 1e3)).toLocaleString() }) }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										style: { color: "var(--dsw-alias-label-tertiary)" },
										children: t("untilReset", { time: row.resetsAt === null ? t("unknown") : remainingTime(row.resetsAt) })
									})
								]
							}, `${row.id}:${row.window}`)),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								style: {
									marginTop: 10,
									color: "var(--dsw-alias-label-tertiary)"
								},
								children: t("updated", { time: updatedAt === void 0 ? t("unknown") : new Date(updatedAt).toLocaleString() })
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								style: {
									marginTop: 6,
									color: "var(--dsw-alias-label-tertiary)"
								},
								children: t("explanation")
							})
						]
					})
				]
			});
		}
		function applyLimits(ctx) {
			const locale = ctx.locale;
			for (const [language, dict] of Object.entries(dictionaries)) ctx.effect(() => locale.register(NS, language, {
				...dict,
				...contextDictionaries[language],
				unknown: dict.unknown,
				unknownContext: contextDictionaries[language].unknown
			}), `codex-limits.locale.${language}`);
			ctx.slots.inject("conversation.composer.dock", () => ctx.slots.register({
				name: "conversation.composer.dock",
				id: "codex-account-limits",
				order: 2,
				locale: NS
			}, CodexLimits));
		}
		// src/client.tsx
		const ENDPOINT = "/api/codex-oauth";
		function pageCopy(language) {
			const ru = language.startsWith("ru");
			const zh = language.startsWith("zh");
			return ru ? {
				title: "OpenAI · Codex",
				intro: "Аккаунт ChatGPT, компоненты и контекст диалогов.",
				connected: "Подключён",
				disconnected: "Не подключён",
				login: "Войти через ChatGPT",
				waiting: "Ожидание авторизации…",
				logout: "Выйти",
				refresh: "Обновить",
				models: "Доступные модели",
				noModels: "Модели появятся после входа.",
				popup: "Продолжить вход в браузере"
			} : zh ? {
				title: "OpenAI · Codex",
				intro: "使用 ChatGPT 账户连接 GPT 模型。登录和 token 刷新完全由本机 Codex app-server 管理。",
				connected: "已连接",
				disconnected: "尚未连接",
				login: "使用 ChatGPT 登录",
				waiting: "等待浏览器授权…",
				logout: "退出登录",
				refresh: "刷新状态",
				models: "可用模型",
				noModels: "登录后将显示账户可用的模型。",
				popup: "如果登录页没有自动打开，请点击这里继续。"
			} : {
				title: "OpenAI · Codex",
				intro: "Connect GPT models with your ChatGPT account. The local Codex app-server owns login and token refresh.",
				connected: "Connected",
				disconnected: "Not connected",
				login: "Sign in with ChatGPT",
				waiting: "Waiting for browser authorization…",
				logout: "Sign out",
				refresh: "Refresh status",
				models: "Available models",
				noModels: "Models available to your account appear after sign-in.",
				popup: "If the sign-in page did not open, continue here."
			};
		}
		async function request(path = "", method = "GET", data) {
			const response = await fetch(`${ENDPOINT}${path}`, {
				method,
				headers: {
					accept: "application/json",
					"content-type": "application/json"
				},
				body: data === void 0 ? void 0 : JSON.stringify(data),
				credentials: "same-origin"
			});
			const body = await response.json();
			if (!response.ok) throw new Error(body.error ?? `HTTP ${String(response.status)}`);
			return body;
		}
		const styles = {
			section: {
				maxWidth: 720,
				padding: "4px 0 32px"
			},
			title: {
				fontSize: 20,
				margin: "0 0 8px"
			},
			intro: {
				color: "var(--dsw-alias-label-secondary, currentColor)",
				lineHeight: 1.6,
				margin: "0 0 20px"
			},
			card: {
				border: "1px solid var(--dsw-alias-border-l2-darkmode-thin, #888)",
				borderRadius: 12,
				padding: 20
			},
			row: {
				display: "flex",
				alignItems: "center",
				justifyContent: "space-between",
				gap: 16
			},
			status: {
				display: "flex",
				alignItems: "center",
				gap: 8,
				fontWeight: 600
			},
			meta: {
				color: "var(--dsw-alias-label-secondary, currentColor)",
				fontSize: 13,
				marginTop: 6
			},
			actions: {
				display: "flex",
				flexWrap: "wrap",
				gap: 8,
				marginTop: 18
			},
			error: {
				color: "#b42318",
				marginTop: 12
			},
			models: { marginTop: 24 },
			list: {
				margin: "10px 0 0",
				paddingLeft: 20,
				lineHeight: 1.8
			}
		};
		function AccountSection({ account, policy, contextControls, manageComponents, language = "en" }) {
			const ru = language.startsWith("ru");
			const copy = pageCopy(language);
			const [limits, setLimits] = (0, react.useState)();
			const [limitsBusy, setLimitsBusy] = (0, react.useState)(false);
			const [modelsOpen, setModelsOpen] = (0, react.useState)(false);
			const [status, setStatus] = (0, react.useState)();
			const [busy, setBusy] = (0, react.useState)(false);
			const [waiting, setWaiting] = (0, react.useState)(false);
			const [device, setDevice] = (0, react.useState)();
			const [copied, setCopied] = (0, react.useState)(false);
			const loginId = (0, react.useRef)();
			const [authUrl, setAuthUrl] = (0, react.useState)();
			const [error, setError] = (0, react.useState)();
			const alive = (0, react.useRef)(true);
			const sequence = (0, react.useRef)(0);
			const refreshing = (0, react.useRef)(false);
			(0, react.useEffect)(() => {
				alive.current = true;
				return () => {
					alive.current = false;
					sequence.current++;
					const id = loginId.current;
					loginId.current = void 0;
					if (id) request(accountPath(account.id, "/login/cancel"), "POST", { loginId: id }).catch(() => {});
				};
			}, [account.id]);
			const refresh = (0, react.useCallback)(async () => {
				if (refreshing.current) return void 0;
				refreshing.current = true;
				const ticket = ++sequence.current;
				try {
					const next = await request(accountPath(account.id));
					if (!alive.current || ticket !== sequence.current) return void 0;
					setStatus(next);
					setError(void 0);
					if (next.authenticated) {
						setWaiting(false);
						setAuthUrl(void 0);
						setDevice(void 0);
						loginId.current = void 0;
					}
					return next;
				} catch (reason) {
					if (alive.current && ticket === sequence.current) setError(reason instanceof Error ? reason.message : String(reason));
					return;
				} finally {
					refreshing.current = false;
				}
			}, [account.id]);
			(0, react.useEffect)(() => {
				refresh();
			}, [refresh]);
			(0, react.useEffect)(() => {
				if (!waiting) return;
				const timer = window.setInterval(() => {
					refresh();
				}, 1200);
				const deadline = window.setTimeout(() => {
					sequence.current++;
					setWaiting(false);
					setDevice(void 0);
					setAuthUrl(void 0);
					setError(ru ? "Время ожидания истекло. Начните вход заново." : "Login timed out. Start sign-in again.");
					const id = loginId.current;
					loginId.current = void 0;
					if (id) request(accountPath(account.id, "/login/cancel"), "POST", { loginId: id }).catch(() => {});
				}, 9e5);
				return () => {
					window.clearInterval(timer);
					window.clearTimeout(deadline);
				};
			}, [refresh, waiting]);
			const login = async () => {
				const popup = window.open("about:blank", "_blank");
				if (popup !== null) popup.opener = null;
				setBusy(true);
				setError(void 0);
				try {
					const result = await request(accountPath(account.id, "/login"), "POST");
					if (!alive.current) {
						popup?.close();
						if (result.loginId) request(accountPath(account.id, "/login/cancel"), "POST", { loginId: result.loginId }).catch(() => {});
						return;
					}
					const url = safeAuthUrl(result.authUrl);
					loginId.current = result.loginId;
					setAuthUrl(url);
					setWaiting(true);
					if (popup !== null) popup.location.href = url;
				} catch (reason) {
					popup?.close();
					setError(reason instanceof Error ? reason.message : String(reason));
				} finally {
					setBusy(false);
				}
			};
			const deviceLogin = async () => {
				setBusy(true);
				setError(void 0);
				setCopied(false);
				try {
					const result = await request(accountPath(account.id, "/login/device"), "POST");
					const verificationUrl = safeAuthUrl(result.verificationUrl);
					if (!alive.current) {
						request(accountPath(account.id, "/login/cancel"), "POST", { loginId: result.loginId }).catch(() => {});
						return;
					}
					loginId.current = result.loginId;
					setDevice({
						...result,
						verificationUrl
					});
					setWaiting(true);
				} catch (reason) {
					if (alive.current) setError(reason instanceof Error ? reason.message : String(reason));
				} finally {
					if (alive.current) setBusy(false);
				}
			};
			const cancel = async () => {
				const id = loginId.current;
				sequence.current++;
				setBusy(true);
				setError(void 0);
				try {
					if (id) await request(accountPath(account.id, "/login/cancel"), "POST", { loginId: id });
					if (alive.current) {
						setWaiting(false);
						setDevice(void 0);
						setAuthUrl(void 0);
						loginId.current = void 0;
					}
				} catch {
					if (alive.current) setError(ru ? "Не удалось отменить вход." : "Could not cancel sign-in.");
				} finally {
					if (alive.current) setBusy(false);
				}
			};
			const logout = async () => {
				setBusy(true);
				setError(void 0);
				try {
					sequence.current++;
					setWaiting(false);
					setAuthUrl(void 0);
					await request(accountPath(account.id, "/logout"), "POST");
					await refresh();
				} catch (reason) {
					setError(reason instanceof Error ? reason.message : String(reason));
				} finally {
					setBusy(false);
				}
			};
			const connected = status?.authenticated === true;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				style: styles.section,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
						style: styles.title,
						children: copy.title
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: styles.intro,
						children: copy.intro
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
						style: styles.meta,
						children: [
							ru ? "В выборе модели выберите провайдер" : "In the model picker, choose provider",
							": ",
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: account.name }),
							" · ",
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", { children: account.provider }),
							". ",
							ru ? "Аккаунты работают независимо; автоматического переключения нет." : "Accounts run independently; there is no automatic switching."
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: styles.card,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								style: styles.row,
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: styles.status,
									role: "status",
									"aria-live": "polite",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.StateDot, { state: status === void 0 ? "ongoing" : connected ? "done" : "idle" }), status === void 0 ? error ? ru ? "Не удалось получить статус" : "Status unavailable" : ru ? "Подключение…" : "Connecting…" : connected ? copy.connected : copy.disconnected]
								}), connected ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									style: styles.meta,
									children: [status.email, status.planType].filter(Boolean).join(" · ")
								}) : null] })
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: styles.actions,
								children: [
									connected ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.Button, {
										variant: "outline",
										type: "button",
										disabled: busy,
										onClick: () => {
											logout();
										},
										children: copy.logout
									}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.Button, {
										variant: "primary",
										type: "button",
										disabled: busy || waiting,
										onClick: () => {
											login();
										},
										children: waiting ? copy.waiting : copy.login
									}),
									!connected ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.Button, {
										variant: "outline",
										type: "button",
										disabled: busy || waiting,
										onClick: () => {
											deviceLogin();
										},
										children: ru ? "Войти по коду устройства" : "Sign in with device code"
									}) : null,
									waiting ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.Button, {
										variant: "outline",
										type: "button",
										disabled: busy,
										onClick: () => {
											cancel();
										},
										children: ru ? "Отменить вход" : "Cancel sign-in"
									}) : null,
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.Button, {
										variant: "outline",
										type: "button",
										disabled: busy,
										onClick: () => {
											refresh();
										},
										children: copy.refresh
									})
								]
							}),
							authUrl === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
								href: authUrl,
								target: "_blank",
								rel: "noreferrer",
								children: copy.popup
							}) }),
							device ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", { children: [
									ru ? "Откройте страницу и введите код:" : "Open the verification page and enter this code:",
									" ",
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", { children: device.userCode }) })
								] }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
									href: device.verificationUrl,
									target: "_blank",
									rel: "noopener noreferrer",
									children: ru ? "Подтвердить вход" : "Verify sign-in"
								}),
								typeof navigator.clipboard?.writeText === "function" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.Button, {
									disabled: busy,
									onClick: () => {
										navigator.clipboard.writeText(device.userCode).then(() => {
											if (alive.current) setCopied(true);
										}).catch(() => {
											if (alive.current) setError(ru ? "Не удалось скопировать код." : "Could not copy code.");
										});
									},
									children: copied ? ru ? "Скопировано" : "Copied" : ru ? "Копировать код" : "Copy code"
								}) : null,
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									role: "status",
									"aria-live": "polite",
									children: copied ? ru ? "Код скопирован" : "Code copied" : ""
								})
							] }) : null,
							error === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								style: styles.error,
								role: "alert",
								children: error
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: styles.models,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.Button, {
										disabled: limitsBusy,
										onClick: () => {
											setLimitsBusy(true);
											request(accountPath(account.id, "/limits")).then((result) => {
												if (alive.current) setLimits(result.windows.map((row) => row.name + " · " + row.window + ": " + row.usedPercent + "%").join(" / ") || (ru ? "Лимиты не сообщены" : "Limits not reported"));
											}).catch((reason) => {
												if (alive.current) setError(String(reason));
											}).finally(() => {
												if (alive.current) setLimitsBusy(false);
											});
										},
										children: ru ? "Лимиты выбранного аккаунта" : "Selected account limits"
									}),
									limits ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										role: "status",
										children: limits
									}) : null,
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.DisclosureRow, {
										icon: null,
										title: `${copy.models}${status?.models.length ? ` (${status.models.length})` : ""}`,
										open: modelsOpen,
										expandable: true,
										onToggle: () => setModelsOpen((open) => !open),
										expandOnRowClick: true,
										children: status?.models.length ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
											style: styles.list,
											children: status.models.map((model) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", { children: [
												model.name,
												" ",
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", { children: model.id })
											] }, model.id))
										}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
											style: styles.meta,
											children: copy.noModels
										})
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: styles.models,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: ru ? "Компоненты" : "Components" }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								style: styles.intro,
								children: ru ? "Провайдер, поиск, загрузка страниц, картинки и политика контекста включаются независимо в карточке плагина." : "Provider, search, page fetching, images and context policy can be enabled independently in the plugin card."
							}),
							manageComponents ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.Button, {
								variant: "outline",
								onClick: manageComponents,
								children: ru ? "Управлять компонентами" : "Manage components"
							}) : null
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: styles.models,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: ru ? "Контекст и старые сессии" : "Context and older sessions" }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								style: styles.intro,
								children: ru ? "Сжатие выполняет Harness: его плагины контекста продолжают управлять историей. Интервал простоя — наша политика, а не гарантированный срок кэша OpenAI." : "Harness performs compaction, so context plugins keep control of history. The idle interval is our policy, not a guaranteed OpenAI cache lifetime."
							}),
							contextControls,
							policy ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ContextSettings, {
								scope: policy,
								ru
							}) : null
						]
					})
				]
			});
		}
		function OpenAiOAuthSection(props) {
			const ru = props.language?.startsWith("ru");
			const [accounts, setAccounts] = (0, react.useState)([{
				id: "default",
				name: "Default",
				provider: "openai-codex"
			}]);
			const [selected, setSelected] = (0, react.useState)("default");
			const [accountMenuOpen, setAccountMenuOpen] = (0, react.useState)(false);
			const [name, setName] = (0, react.useState)("");
			const [error, setError] = (0, react.useState)("");
			const [busy, setBusy] = (0, react.useState)(false);
			(0, react.useEffect)(() => {
				let active = true;
				request("/accounts").then((result) => {
					if (active) setAccounts(result.accounts);
				}).catch((reason) => {
					if (active) setError(String(reason));
				});
				return () => {
					active = false;
				};
			}, []);
			const account = accounts.find((item) => item.id === selected) ?? accounts[0];
			const save = async (rename) => {
				if (!name.trim() || !account) return;
				setBusy(true);
				setError("");
				try {
					const result = await request(rename ? "/accounts/" + encodeURIComponent(account.id) : "/accounts", rename ? "PATCH" : "POST", { name: name.trim() });
					const list = await request("/accounts");
					setAccounts(list.accounts);
					if (!rename) setSelected(result.account.id);
					setName("");
				} catch (reason) {
					setError(String(reason));
				} finally {
					setBusy(false);
				}
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					...styles.card,
					maxWidth: 680,
					marginBottom: 16
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Appearance, { ru: !!ru }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: styles.row,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: ru ? "Аккаунт" : "Account" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.Menu, {
							open: accountMenuOpen && !busy,
							selectedId: account?.id,
							items: accounts.map((item) => ({
								id: item.id,
								label: item.name
							})),
							onSelect: (id) => {
								setSelected(id);
								setName("");
								setError("");
								setAccountMenuOpen(false);
							},
							onClose: () => setAccountMenuOpen(false),
							anchor: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_deepseek_ai_dsh_client_ui_primitives_client.Button, {
								disabled: busy,
								"aria-label": ru ? "Выбрать аккаунт" : "Choose account",
								"aria-haspopup": "menu",
								"aria-expanded": accountMenuOpen && !busy,
								onClick: () => setAccountMenuOpen((value) => !value),
								children: [account?.name ?? (ru ? "Выбрать" : "Choose"), " ▾"]
							})
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: styles.actions,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.Input, {
								"aria-label": ru ? "Имя аккаунта" : "Account name",
								placeholder: ru ? "Личный / Рабочий" : "Personal / Work",
								value: name,
								maxLength: 80,
								disabled: busy,
								onChange: (event) => setName(event.target.value)
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.Button, {
								disabled: busy || !name.trim(),
								onClick: () => {
									save(false);
								},
								children: ru ? "Добавить аккаунт" : "Add account"
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.Button, {
								disabled: busy || !name.trim(),
								onClick: () => {
									save(true);
								},
								children: ru ? "Переименовать выбранный" : "Rename selected"
							})
						]
					}),
					error ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						role: "alert",
						style: styles.error,
						children: error
					}) : null
				]
			}), account ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(AccountSection, {
				...props,
				account
			}, account.id) : null] });
		}
		const inject = [
			"slots",
			"locale",
			"configForms"
		];
		function apply(ctx) {
			applyLimits(ctx);
			applyContextIndicator(ctx);
			const directory = ctx.configForms.describe();
			const subscribeDirectory = (listener) => directory.subscribe(listener);
			const getDirectorySnapshot = () => directory.getSnapshot();
			const subscribeLocale = (listener) => ctx.locale.subscribe(listener);
			const getLocale = () => ctx.locale.getLocale().active;
			const Section = (props) => {
				const language = (0, react.useSyncExternalStore)(subscribeLocale, getLocale);
				const snapshot = (0, react.useSyncExternalStore)(subscribeDirectory, getDirectorySnapshot);
				(0, react.useEffect)(() => {
					directory.ensure();
				}, []);
				const [selected, setSelected] = (0, react.useState)("");
				const [backend, setBackend] = (0, react.useState)("");
				const namespaces = snapshot.view?.namespaces ?? [];
				const policies = namespaces.filter((n) => hasSettingsFields(n.schema, ["idleMinutes", "minHistoryTokens"]));
				const backends = namespaces.filter((n) => isCodexCapSchema(n.schema));
				const policyId = selectSettingsId(policies, selected);
				const backendId = selectSettingsId(backends, backend);
				const policy = policies.some((n) => n.ns === policyId) ? ctx.configForms.get(policyId) : void 0;
				const navigation = ctx.get("pluginNavigation");
				const ru = language.startsWith("ru");
				const contextControls = /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [[{
					items: policies,
					value: selected,
					change: setSelected,
					label: ru ? "Политика простоя" : "Idle policy"
				}, {
					items: backends,
					value: backend,
					change: setBackend,
					label: ru ? "Компонент сжатия" : "Compaction backend"
				}].map((group) => group.items.length > 1 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives_client.SegmentedControl, {
					id: group.label,
					label: group.label,
					value: group.value,
					onChange: group.change,
					options: [{
						value: "",
						label: ru ? "Выберите…" : "Select…"
					}, ...group.items.map((n) => ({
						value: n.ns,
						label: n.ns
					}))]
				}, group.label) : null), backends.some((n) => n.ns === backendId) ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CompactionSettings, {
					scope: ctx.configForms.get(backendId),
					ru: language.startsWith("ru")
				}, backendId) : null] });
				return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(OpenAiOAuthSection, {
					...props,
					contextControls,
					language,
					policy,
					...navigation ? { manageComponents: () => {
						props.close();
						navigation.openBundle("dsh-openai-oauth");
					} } : {}
				});
			};
			ctx.slots.inject("settings.section", () => ctx.slots.register({
				name: "settings.section",
				id: "openai-oauth",
				order: 11,
				label: () => "OpenAI · Codex"
			}, Section));
		}
		exports.OpenAiOAuthSection = OpenAiOAuthSection;
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});
