/* eslint-disable */
export default {
  displayName: 'tickets',
  preset: '../../jest.preset.js',
  testEnvironment: 'node',
  transform: {
    '^.+\\.[tj]s$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.spec.json' }],
  },
  moduleFileExtensions: ['ts', 'js', 'html'],
  coverageDirectory: '../../coverage/apps/tickets',
  moduleNameMapper: {
    '^@cinema/shared$': '<rootDir>/../../libs/shared/src/index.ts',
    '^@cinema/shared/(.*)$': '<rootDir>/../../libs/shared/src/$1',
  },
};
