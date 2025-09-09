/* eslint-disable */
export default {
  displayName: 'auth',
  preset: '../../jest.preset.js',
  testEnvironment: 'node',
  transform: {
    '^.+\\.[tj]s$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.spec.json' }],
  },
  moduleFileExtensions: ['ts', 'js', 'html'],
  coverageDirectory: '../../coverage/apps/auth',
  moduleNameMapper: {
    '^@cinema/shared$': '<rootDir>/../../libs/shared/src/index.ts',
    '^@cinema/shared/(.*)$': '<rootDir>/../../libs/shared/src/$1',
  },
};
