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
      outputDir: '../../../../../testreports/hcui-legacy-takeoff-feature',
      outputFile: 'hcui-legacy-takeoff-feature.xml',
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../../testreports/hcui-legacy-takeoff-feature/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 86,
          branches: 55,
          functions: 80,
          lines: 85,
        },
      },
    },
  });
};
