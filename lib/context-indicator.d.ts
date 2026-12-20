import type { Context } from '@deepseek-ai/cordis';
import { z } from 'zod';
declare const viewSchema: z.ZodObject<{
    provider: z.ZodString;
    model: z.ZodString;
    totalTokens: z.ZodNullable<z.ZodNumber>;
    capacity: z.ZodNullable<z.ZodNumber>;
    source: z.ZodEnum<{
        unavailable: "unavailable";
        contextUsage: "contextUsage";
    }>;
}, z.core.$strip>;
export type CodexContextView = z.infer<typeof viewSchema>;
declare const stateSchema: z.ZodObject<{
    route: z.ZodNullable<z.ZodObject<{
        provider: z.ZodString;
        model: z.ZodString;
    }, z.core.$strip>>;
    context: z.ZodNullable<z.ZodObject<{
        provider: z.ZodString;
        model: z.ZodString;
        capacity: z.ZodNullable<z.ZodNumber>;
    }, z.core.$strip>>;
    sample: z.ZodNullable<z.ZodNumber>;
    view: z.ZodNullable<z.ZodObject<{
        provider: z.ZodString;
        model: z.ZodString;
        totalTokens: z.ZodNullable<z.ZodNumber>;
        capacity: z.ZodNullable<z.ZodNumber>;
        source: z.ZodEnum<{
            unavailable: "unavailable";
            contextUsage: "contextUsage";
        }>;
    }, z.core.$strip>>;
}, z.core.$strip>;
type State = z.infer<typeof stateSchema>;
declare module '@deepseek-ai/dsh-session-projection/types' {
    interface SessionProjectionMap {
        codexContext: CodexContextView | null;
    }
}
/** Expose only Codex's last valid measurement, with no text or derived prices. */
export declare const codexContextProjection: {
    key: "codexContext";
    stateVersion: number;
    stateSchema: z.ZodObject<{
        route: z.ZodNullable<z.ZodObject<{
            provider: z.ZodString;
            model: z.ZodString;
        }, z.core.$strip>>;
        context: z.ZodNullable<z.ZodObject<{
            provider: z.ZodString;
            model: z.ZodString;
            capacity: z.ZodNullable<z.ZodNumber>;
        }, z.core.$strip>>;
        sample: z.ZodNullable<z.ZodNumber>;
        view: z.ZodNullable<z.ZodObject<{
            provider: z.ZodString;
            model: z.ZodString;
            totalTokens: z.ZodNullable<z.ZodNumber>;
            capacity: z.ZodNullable<z.ZodNumber>;
            source: z.ZodEnum<{
                unavailable: "unavailable";
                contextUsage: "contextUsage";
            }>;
        }, z.core.$strip>>;
    }, z.core.$strip>;
    init: () => {
        route: null;
        context: null;
        sample: null;
        view: null;
    };
    apply(state: State, event: import("@deepseek-ai/dsh-session").SessionEvent): State;
    wire: {
        viewSchema: z.ZodNullable<z.ZodObject<{
            provider: z.ZodString;
            model: z.ZodString;
            totalTokens: z.ZodNullable<z.ZodNumber>;
            capacity: z.ZodNullable<z.ZodNumber>;
            source: z.ZodEnum<{
                unavailable: "unavailable";
                contextUsage: "contextUsage";
            }>;
        }, z.core.$strip>>;
        view: (state: State) => {
            provider: string;
            model: string;
            totalTokens: number | null;
            capacity: number | null;
            source: "unavailable" | "contextUsage";
        } | null;
    };
};
export declare const name = "codex-context-indicator";
export declare const inject: string[];
export declare function apply(ctx: Context): Promise<void>;
declare const _default: {
    name: string;
    inject: string[];
    apply: typeof apply;
};
export default _default;
