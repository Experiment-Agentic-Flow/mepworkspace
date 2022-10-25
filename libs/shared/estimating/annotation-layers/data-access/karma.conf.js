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
      outputDir: '../../../../../testreports/shared-estimating-annotation-layers-data-access',
      outputFile: 'shared-estimating-annotation-layers-data-access.xml',
    },
    coverageReporter: {
      ...baseConfig.coverageReporter,
      dir: join(__dirname, '../../../../../testreports/shared-estimating-annotation-layers-data-access/coverage'),
      check: {
        global: {
          functions: 95,
          statements: 95,
          branches: 85,
          lines: 95,
        },
      },
    },
  });
};
