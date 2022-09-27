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
      outputDir: '../../../../../testreports/ecui-shared-estimates-data-access',
      outputFile: 'ecui-shared-estimates-data-access.xml'
    },
    coverageReporter: {
      ...baseConfig.coverageReporter,
      dir: join(__dirname, '../../../../../testreports/ecui-shared-estimates-data-access/coverage'),
      check: {
        emitWarning: false,
        global: {
          statements: 92,
          branches: 86,
          functions: 88,
          lines: 91
        }
      }
    }
  });
};
