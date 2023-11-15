const nxPreset = require('@nx/jest/preset').default;

module.exports = { ...nxPreset,

  // I tried to use this settings for compiling java script code 
    testMatch: ['**/+(*.)+(spec|test).+(ts|js)?(x)'],
    transform: {
      '^(?!.*\\.(js|jsx|ts|tsx|css|json)$)': '@nrwl/react/plugins/jest',
      '^.+\\.[tj]sx?$': [
        'ts-jest',
        { presets: ['@nrwl/react/babel'], isolatedModules: true },
      ],
    },
    moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx'],
    testPathIgnorePatterns: ['node_modules/.*'],
    coveragePathIgnorePatterns: ['node_modules'],
};
