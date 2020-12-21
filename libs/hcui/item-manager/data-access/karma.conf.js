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
      dir: join(__dirname, '../../../../coverage/libs/hcui/item-manager/data-access'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 95,
          branches: 88,
          functions: 92,
          lines: 95
        }
      }
    }
  });
};
