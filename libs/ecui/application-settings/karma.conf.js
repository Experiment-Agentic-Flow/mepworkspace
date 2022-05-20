// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../../karma.conf');

module.exports = function(config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    junitReporter: {
      ...baseConfig.junitReporter,
      outputDir: '../../../../testreports/ecui-application-settings',
      outputFile: 'ecui-application-settings.xml'
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../testreports/ecui-application-settings/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 92,
          branches: 87,
          functions: 88,
          lines: 91
        }
      }
    }
  });
};
