module.exports = {
  testEnvironment: "jsdom",
  setupFiles: ["<rootDir>/jest.env.cjs"],
  setupFilesAfterEnv: ["<rootDir>/src/setupTests.js"],
  moduleNameMapper: {
    "^axios$": require.resolve("axios"),
    "\\.(css|scss|sass|less)$": "<rootDir>/jest.style.cjs"
  }
};
