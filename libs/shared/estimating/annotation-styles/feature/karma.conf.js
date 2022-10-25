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
      outputDir: '../../../../../testreports/shared-estimating-annotation-styles-feature',
      outputFile: 'shared-estimating-annotation-styles-feature.xml',
    },
    coverageReporter: {
      ...baseConfig.coverageReporter,
      dir: join(__dirname, '../../../../../testreports/shared-estimating-annotation-styles-feature/coverage'),
      check: {
        global: {
          statements: 100,
          branches: 96,
          functions: 100,
          lines: 100,
        },
      },
    },
  });
};
