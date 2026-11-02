/**
 * astro-env.d.ts — local ambient declarations for Astro's virtual modules,
 * used by `tsc` so the typecheck gate passes WITHOUT depending on the generated
 * `.astro/content.d.ts` (whose `astro:content` augmentation does not reliably
 * reach a standalone `tsc` invocation in Astro 5.18+; the generated file omits
 * `getCollection` when a content_layer collection is present).
 *
 * At build/dev time Astro's Vite pipeline injects the full, real modules; these
 * shims exist only for the offline `tsc --noEmit` typecheck. Keep them close to
 * Astro's public surface.
 */

declare module "astro/loaders" {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  type ZodSchema = any;
  export interface LoaderContext {
    collection: string;
    store: unknown;
    meta: unknown;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    logger: any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    config: any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    parseData<T extends Record<string, unknown>>(args: { id: string; data: T }): Promise<T>;
    renderMarkdown(content: string): Promise<unknown>;
    generateDigest(data: Record<string, unknown> | string): string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    watcher?: any;
  }
  export interface Loader {
    name: string;
    load: (context: LoaderContext) => Promise<void>;
    schema?: ZodSchema;
  }
  export interface GlobOptions {
    pattern: string | string[];
    base?: string;
  }
  export function glob(options: GlobOptions): Loader;
}

declare module "astro:content" {
  export const z: typeof import("zod").z;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  type CollectionConfig = { loader?: unknown; schema?: unknown };
  export interface Collection<C extends string, S = unknown> {
    collection: C;
    schema: S;
  }
  export function defineCollection<T extends CollectionConfig>(config?: T): Collection<never, T>;
  export function getCollection<T = AstroEntryData>(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    collection?: string,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    filter?: (entry: T) => boolean,
  ): Promise<T[]>;
  export function getEntry(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    entry: { collection: string; id?: string; slug?: string },
  ): Promise<AstroEntryData | undefined>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  export function reference(collection: string): ZodSchema;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  export interface ZodType {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    [key: string]: any;
  }
}

declare module "astro:env/runtime" {
  export const process: { env: Record<string, string | undefined> };
}
