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
      outputDir: '../../../../../testreports/shared-estimating-drawing-scales-feature',
      outputFile: 'shared-estimating-drawing-scales-feature.xml',
    },
    coverageReporter: {
      ...baseConfig.coverageReporter,
      dir: join(__dirname, '../../../../../testreports/shared-estimating-drawing-scales-feature/coverage'),
      check: {
        global: {
          statements: 98,
          branches: 100,
          functions: 94,
          lines: 97,
        },
      },
    },
  });
};
