// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../../../karma.conf');

module.exports = function(config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../coverage/libs/teklamep/elementselector/util'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 99,
          branches: 89,
          functions: 100,
          lines: 99
        }
      }
    }
  });
};
