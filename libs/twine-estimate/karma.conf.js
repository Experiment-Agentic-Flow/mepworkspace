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
      dir: join(__dirname, '../../coverage/libs/twine-estimate'),
      thresholds: {
        emitWarning: false,
        global: {
          // TODO: will change it later
          statements: 40,
          branches: 40,
          functions: 30,
          lines: 40,
        }
      }
    }
  });
};
