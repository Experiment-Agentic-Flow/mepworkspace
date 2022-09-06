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
      outputDir: '../../../../testreports/shared-mep-license-v3-data-access',
      outputFile: 'shared-mep-license-v3-data-access.xml',
    },
    coverageReporter: {
      ...baseConfig.coverageReporter,
      dir: join(__dirname, '../../../../testreports/shared-mep-license-v3-data-access/coverage'),
      check: {
        global: {
          statements: 96,
          branches: 93,
          functions: 96,
          lines: 96,
        },
      },
    },
  });
};
