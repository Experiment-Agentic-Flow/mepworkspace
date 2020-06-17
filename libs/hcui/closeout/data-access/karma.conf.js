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
      dir: join(__dirname, '../../../../coverage/libs/hcui/closeout/data-access'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 99,
          branches: 92,
          functions: 99,
          lines: 98
        }
      }
    }
  });
};
