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
      outputDir: '../../../../testreports/shared-application-settings-data-access',
      outputFile: 'shared-application-settings-data-access.xml',
    },
    coverageReporter: {
      ...baseConfig.coverageReporter,
      dir: join(__dirname, '../../../../testreports/shared-application-settings-data-access/coverage'),
      check: {
        global: {
          statements: 97,
          branches: 89,
          functions: 100,
          lines: 97,
        },
      },
    },
  });
};
