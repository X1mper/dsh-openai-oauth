import type { Context } from '@deepseek-ai/cordis';
import './runtime.js';
export declare const name = "codex-account";
export declare const inject: string[];
export declare const Config: import("@deepseek-ai/schemastery").default<Schemastery.ObjectS<NoInfer<{
    remoteAccessService: import("@deepseek-ai/schemastery").default<string, string, "plain">;
}>>, Schemastery.ObjectT<NoInfer<{
    remoteAccessService: import("@deepseek-ai/schemastery").default<string, string, "plain">;
}>>, "plain">;
export declare function apply(ctx: Context, config?: {
    remoteAccessService?: string;
}): void;
declare const _default: {
    name: string;
    inject: string[];
    Config: import("@deepseek-ai/schemastery").default<Schemastery.ObjectS<NoInfer<{
        remoteAccessService: import("@deepseek-ai/schemastery").default<string, string, "plain">;
    }>>, Schemastery.ObjectT<NoInfer<{
        remoteAccessService: import("@deepseek-ai/schemastery").default<string, string, "plain">;
    }>>, "plain">;
    apply: typeof apply;
};
export default _default;
