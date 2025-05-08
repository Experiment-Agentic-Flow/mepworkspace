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
      outputDir: '../../../../../testreports/ecui-shared-cost-library-model',
      outputFile: 'ecui-shared-cost-library-model.xml'
    },
    coverageReporter: {
      ...baseConfig.coverageReporter,
      dir: join(__dirname, '../../../../../testreports/ecui-shared-cost-library-model/coverage'),
      check: {
        emitWarning: false,
        global: {
          statements: 70,
          branches: 57,
          functions: 70,
          lines: 70
        }
      }
    }
  });
};
