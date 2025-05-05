// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../../../../karma.conf');

module.exports = function (config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    junitReporter: {
      ...baseConfig.junitReporter,
      outputDir: '../../../../../testreports/ecui-shared-cost-library-service-data-access',
      outputFile: 'ecui-shared-cost-library-service-data-access.xml'
    },
    coverageReporter: {
      ...baseConfig.coverageReporter,
      dir: join(__dirname, '../../../../../testreports/ecui-shared-cost-library-service-data-access/coverage'),
      check: {
        emitWarning: false,
        global: {
          statements: 80,
          branches: 65,
          functions: 80,
          lines: 80
        }
      }
    }
  });
};
