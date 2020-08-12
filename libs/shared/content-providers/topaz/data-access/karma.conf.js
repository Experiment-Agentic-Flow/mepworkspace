// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../../../../karma.conf');

module.exports = function(config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../../coverage/libs/shared/content-providers/topaz/data-access'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 97,
          branches: 93,
          functions: 94,
          lines: 97
        }
      }
    }
  });
};
