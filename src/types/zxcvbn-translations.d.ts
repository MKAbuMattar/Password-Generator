// The language packs ship translations.d.ts, but TypeScript looks for .d.mts next to the .mjs we deep-import.
declare module '@zxcvbn-ts/*/dist/translations.mjs' {
  const translations: {
    warnings: Record<string, string>;
    suggestions: Record<string, string>;
    timeEstimation: Record<string, string>;
  };
  export default translations;
}
