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
      outputDir: '../../../../../../testreports/ecui-shared-formulas-feature',
      outputFile: 'ecui-shared-formulas-feature.xml'
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../../../testreports/ecui-shared-formulas-feature/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 83,
          branches: 57,
          functions: 78,
          lines: 84
        }
      }
    }
  });
};
