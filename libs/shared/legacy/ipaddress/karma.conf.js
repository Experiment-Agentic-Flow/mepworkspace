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
      outputDir: '../../../../testreports/shared-legacy-ipaddress',
      outputFile: 'shared-legacy-ipaddress.xml',
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../testreports/shared-legacy-ipaddress/coverage'),
      thresholds: {
        global: {
          branches: 100,
          functions: 93,
          lines: 97,
          statements: 98,
        },
      },
    },
  });
};
