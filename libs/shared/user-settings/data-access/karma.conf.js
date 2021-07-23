// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../../../karma.conf');

module.exports = function (config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    junitReporter: {
      ...baseConfig.junitReporter,
      outputDir: '../../../../testreports/shared-settings-data-access',
      outputFile: 'shared-user-settings-data-access.xml'
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../coverage/libs/shared/settings/data-access'),
      dir: join(__dirname, '../../../../testreports/shared-user-settings-data-access/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 95,
          branches: 90,
          functions: 95,
          lines: 95,
        }
      }
    },
  });
};
