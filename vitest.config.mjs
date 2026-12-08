import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        // Use jsdom for React component testing
        environment: "jsdom",

        // Enable globals (describe, it, expect)
        globals: true,

        // Point to where tests live
        include: ["__tests__/**/*.{test,spec}.{ts,tsx}"],

        // Setup file runs before each test file
        setupFiles: ["./test/setup.ts"],

        testTimeout: 10000,

        // Coverage configuration
        coverage: {
            provider: "v8",
            reporter: ["text", "json", "html", "lcov"],

            // Directories to exclude from coverage reports
            exclude: [
                "**/node_modules/**",
                "**/*.d.ts",
                // Static game data, not executable code
                "**/data/**/*.json",
                // Styles, not executable code
                "**/app/globals.css",
                // "lib/interfaces/**",
                // "lib/types/**",
                "test/**",
            ],

            // Report directories
            reportsDirectory: "./reports/vitest",

            // Global (aggregate) thresholds for CI (will fail if not met)
            thresholds: {
                global: {
                    branches: 95,
                    functions: 95,
                    lines: 95,
                    statements: 95,
                },

                // Per-file thresholds (every file matching the glob must meet
                // these minimums individually; globs do not inherit a top-level
                // perFile, so it is set explicitly here)
                "**": {
                    branches: 90,
                    functions: 90,
                    lines: 90,
                    statements: 90,
                    perFile: true,
                },
            },

            // Watermarks for colored output in reports
            // watermarks: {
            //     branches: [50, 90],
            //     functions: [50, 90],
            //     lines: [50, 90],
            //     statements: [50, 90],
            // },
        },
    },

    // Path aliases matching your tsconfig.json
    resolve: {
        tsconfigPaths: true,
    },
});
