const { getJestProjects } = require('@nrwl/jest');

module.exports = {
  projects: [
    'apps/auth/jest.config.ts',
    'apps/tickets/jest.config.ts', 
    'apps/notifications/jest.config.ts',
    'libs/shared/jest.config.ts',
  ],
  testEnvironment: 'node',
  collectCoverageFrom: [
    '**/*.{ts,tsx}',
    '!**/*.d.ts',
    '!**/node_modules/**',
    '!**/dist/**',
    '!**/coverage/**',
  ],
};
