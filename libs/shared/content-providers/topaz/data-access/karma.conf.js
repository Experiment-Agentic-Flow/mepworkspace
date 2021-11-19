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
      outputDir: '../../../../../testreports/shared-content-providers-topaz-data-access',
      outputFile: 'shared-content-providers-topaz-data-access.xml'
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../../testreports/shared-content-providers-topaz-data-access/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 100,
          branches: 98,
          functions: 100,
          lines: 100
        }
      }
    }
  });
};
