// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../../../../karma.conf');

module.exports = function (config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    junitReporter: {
      ...baseConfig.junitReporter,
      outputDir: '../../../../../testreports/shared-estimating-annotations-feature',
      outputFile: 'shared-estimating-annotations-feature.xml',
    },
    coverageReporter: {
      ...baseConfig.coverageReporter,
      dir: join(__dirname, '../../../../../testreports/shared-estimating-annotations-feature/coverage'),
      check: {
        global: {
          statements: 99,
          branches: 90,
          functions: 98,
          lines: 99,
        },
      },
    },
  });
};
