// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../../../karma.conf');

module.exports = function(config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    junitReporter: {
      ...baseConfig.junitReporter,
      outputDir: '../../../../testreports/hcui-purchase-orders-data-access',
      outputFile: 'hcui-purchase-orders-data-access.xml'
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../testreports/hcui-purchase-orders-data-access/coverage'),
      thresholds: {
        emitWarning: true,
        global: {
          functions: 95,
          statements: 97,
          branches: 99,
          lines: 97
        }
      }
    }
  });
};
