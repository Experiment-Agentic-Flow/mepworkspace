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
      dir: join(__dirname, '../../../../coverage/libs/hcui/drawings/data-access'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 97,
          branches: 91,
          functions: 95,
          lines: 96,
        }
      }
    }
  });
};
