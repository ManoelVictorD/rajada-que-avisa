import js from "@eslint/js";
export default [
  { ignores: ["node_modules/**", "web/tests/**"] },
  js.configs.recommended,
  {
    files: ["web/src/**/*.js", "tests/**/*.mjs", "scripts/**/*.mjs", "eslint.config.js"],
    languageOptions: { ecmaVersion: 2024, sourceType: "module",
      globals: { window: "readonly", document: "readonly", localStorage: "readonly", navigator: "readonly", location: "readonly", URL: "readonly", Blob: "readonly", process: "readonly", console: "readonly" } },
    rules: {
      "no-restricted-syntax": ["error",
        { selector: "MemberExpression[property.name='innerHTML']", message: "innerHTML proibido: use textContent e createElement." },
        { selector: "CallExpression[callee.name='eval']", message: "eval proibido." }],
      eqeqeq: "error",
      "no-var": "error",
      "prefer-const": "error",
    },
  },
  {
    files: ["web/frame-buster.js"],
    languageOptions: { ecmaVersion: 2024, sourceType: "script",
      globals: { window: "readonly" } },
  },
  {
    files: ["web/observabilidade-ui.js"],
    languageOptions: { ecmaVersion: 2024, sourceType: "script",
      globals: { window: "readonly", document: "readonly", addEventListener: "readonly", PerformanceObserver: "readonly" } },
  },
  {
    files: ["web/sw.js"],
    languageOptions: { globals: { self: "readonly", caches: "readonly", fetch: "readonly", URL: "readonly" } },
  },
];
