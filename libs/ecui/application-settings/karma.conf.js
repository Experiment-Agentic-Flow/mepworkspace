// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../karma.conf');

module.exports = function(config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    junitReporter: {
      ...baseConfig.junitReporter,
      outputDir: '../../testreports/application-settings',
      outputFile: 'application-settings.xml'
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../testreports/application-settings/coverage'),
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
