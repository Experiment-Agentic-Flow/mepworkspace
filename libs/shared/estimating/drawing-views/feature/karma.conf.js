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
      outputDir: '../../../../../testreports/shared-estimating-drawings-views-feature',
      outputFile: 'shared-estimating-drawings-views-feature.xml',
    },
    coverageReporter: {
      ...baseConfig.coverageReporter,
      dir: join(__dirname, '../../../../../testreports/shared-estimating-drawings-views-feature/coverage'),
      check: {
        global: {
          statements: 85,
          branches: 85,
          functions: 85,
          lines: 85,
        },
      },
    },
  });
};
