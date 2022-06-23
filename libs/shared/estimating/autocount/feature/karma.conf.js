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
      outputDir: '../../../../../testreports/shared-estimating-autocount-feature',
      outputFile: 'shared-estimating-autocount-feature.xml',
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../../testreports/shared-estimating-autocount-feature/coverage'),
      thresholds: {
        global: {
          statements: 97,
          branches: 97,
          functions: 96,
          lines: 97,
        },
      },
    },
  });
};
