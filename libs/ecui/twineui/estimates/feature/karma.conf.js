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
      outputDir: '../../../../../testreports/ecui-estimates-feature',
      outputFile: 'ecui-estimates-feature.xml'
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../../testreports/ecui-estimates-feature/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 80,
          branches: 65,
          functions: 85,
          lines: 80,
        }
      }
    }
  });
};

