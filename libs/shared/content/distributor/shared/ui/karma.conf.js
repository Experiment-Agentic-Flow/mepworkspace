// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../../../../../karma.conf');

module.exports = function (config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    junitReporter: {
      ...baseConfig.junitReporter,
      outputDir: '../../../../../../testreports/shared-content-distributor-shared-ui',
      outputFile: 'shared-content-distributor-shared-ui.xml',
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      //dir: join(__dirname, '../../../../testreports/shared-content-distributor-shared-ui/coverage'),
      dir: join(__dirname, '../../../../../../testreports/shared-content-distributor-shared-ui/coverage'),
      thresholds: {
        global: {
          functions: 100,
          statements: 100,
          branches: 100,
          lines: 100,
        },
      },
    },
  });
};
