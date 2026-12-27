import nextJest from "next/jest.js";

const createJestConfig = nextJest({ dir: "./" });

/** @type {import('jest').Config} */
const config = {
  testEnvironment: "jsdom",
  clearMocks: true,
  modulePathIgnorePatterns: ["<rootDir>/.next/"],
  testMatch: ["<rootDir>/src/**/tests/**/*.test.{js,jsx}"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },
};

// query-string and its dependencies are published as ES modules only, so they
// have to be transpiled. next/jest ignores all of node_modules by default, and
// its patterns can only be replaced after the config has been resolved.
const esmPackages = [
  "query-string",
  "decode-uri-component",
  "filter-obj",
  "split-on-first",
].join("|");

const jestConfig = async () => ({
  ...(await createJestConfig(config)()),
  transformIgnorePatterns: [
    `/node_modules/(?!\\.pnpm/)(?!(${esmPackages})/)`,
    `/node_modules/\\.pnpm/(?!(${esmPackages})@)`,
    "^.+\\.module\\.(css|sass|scss)$",
  ],
});

export default jestConfig;
