// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../../../../karma.conf');

module.exports = function(config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    junitReporter: {
      ...baseConfig.junitReporter,
      outputDir: '../../../../../testreports/ecui-shared-keyquantitytypes-data-access',
      outputFile: 'ecui-shared-keyquantitytypes-data-access.xml'
    },
    coverageReporter: {
      ...baseConfig.coverageReporter,
      dir: join(__dirname, '../../../../../testreports/ecui-shared-keyquantitytypes-data-access/coverage'),
      check: {
        emitWarning: false,
        global: {
          statements: 34,
          branches: 38,
          functions: 35,
          lines: 33
        }
      }
    }
  });
};
