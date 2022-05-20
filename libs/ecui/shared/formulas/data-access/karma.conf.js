// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../../../../karma.conf');

module.exports = function(config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    junitReporter: {
      ...baseConfig.junitReporter,
      outputDir: '../../../../../../testreports/ecui-shared-formulas-data-access',
      outputFile: 'ecui-shared-formulas-data-access.xml'
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../../../testreports/ecui-shared-formulas-data-access/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 54,
          branches: 35,
          functions: 57,
          lines: 54
        }
      }
    }
  });
};
