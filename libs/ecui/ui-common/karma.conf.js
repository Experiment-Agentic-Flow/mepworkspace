// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../../karma.conf');

module.exports = function(config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    junitReporter: {
      ...baseConfig.junitReporter,
      outputDir: '../../../testreports/ecui-ui-common',
      outputFile: 'ecui-ui-common.xml'
    },
    coverageReporter: {
      ...baseConfig.coverageReporter,
      dir: join(__dirname, '../../../testreports/ecui-ui-common/coverage'),
      check: {
        emitWarning: false,
        global: {
          statements: 86,
          branches: 77,
          functions: 91,
          lines: 88
        }
      }
    }
  });
};
