module.exports = {
  testEnvironment: 'node',
  roots: ['<rootDir>/src', '<rootDir>/routes', '<rootDir>/services', '<rootDir>/middleware'],
  testMatch: [
    '**/__tests__/**/*.+(ts|tsx|js)',
    '**/*.(test|spec).+(ts|tsx|js)'
  ],
  transform: {
    '^.+\\.(ts|tsx)$': 'ts-jest',
  },
  collectCoverageFrom: [
    'routes/**/*.{js,ts}',
    'services/**/*.{js,ts}',
    'middleware/**/*.{js,ts}',
    '!**/*.d.ts',
    '!**/node_modules/**',
    '!**/coverage/**'
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  },
  setupFilesAfterEnv: ['<rootDir>/src/test/setup.js'],
  testTimeout: 10000
};