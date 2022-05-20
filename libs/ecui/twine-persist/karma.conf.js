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
      outputDir: '../../../../testreports/ecui-twine-persist',
      outputFile: 'ecui-twine-persist.xml'
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../testreports/ecui-twine-persist/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 60,
          branches: 40,
          functions: 70,
          lines: 60,
        }
      }
    }
  });
};
