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
      outputDir: '../../../../testreports/ecui-mepfeature',
      outputFile: 'ecui-mepfeature.xml'
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../testreports/ecui-mepfeature/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 89,
          branches: 76,
          functions: 100,
          lines: 88
        }
      }
    }
  });
};
