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
      outputDir: '../../../../../../testreports/ecui-twineui-estimates-data-access',
      outputFile: 'ecui-twineui-estimates-data-access.xml'
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../../../testreports/ecui-twineui-estimates-data-access/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 94,
          branches: 85,
          functions: 95,
          lines: 93
        }
      }
    }
  });
};
