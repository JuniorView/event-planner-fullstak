import type { Config } from 'jest';

const config: Config = {
    preset: 'ts-jest', //damit Jest TypeScript-Dateien versteht.
    testEnvironment: 'node',
    testMatch: ['**/*.test.ts'],
    testTimeout: 20000,
};

export default config;
