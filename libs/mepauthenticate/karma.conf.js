// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../karma.conf');

module.exports = function(config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../coverage/libs/mepauthenticate'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 75,
          branches: 10,
          functions: 55,
          lines: 75,
        }
      }
    }
  });
};
