// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../../karma.conf');

module.exports = function(config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(
        __dirname,
        '../../../coverage/libs/shared/devextreme-test-doubles'
      ),
      thresholds: {
        emitWarning: false,
        global: {
          // functions will not be included because it is zero
          // it is ok. no functions implemented to be tested
          statements: 96,
          branches: 100,
          lines: 97
        }
      }
    }
  });
};
