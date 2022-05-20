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
      outputDir: '../../../../../../testreports/ecui-shared-cost-types-data-access',
      outputFile: 'ecui-shared-cost-types-data-access.xml'
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../../../testreports/ecui-shared-cost-types-data-access/coverage'),
      thresholds: {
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
