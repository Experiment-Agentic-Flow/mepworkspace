// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../karma.conf');

module.exports = function (config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../coverage/libs/teklalicense'),
      thresholds: {
        emitWarning: false,
        global: {
          // TODO: will change it later
          statements: 75,
          branches: 43,
          functions: 70,
          lines: 75,
        }
      }
    }
  });
};
