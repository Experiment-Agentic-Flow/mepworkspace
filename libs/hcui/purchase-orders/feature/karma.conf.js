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
      outputDir: '../../../../testreports/hcui-purchase-orders-feature',
      outputFile: 'hcui-purchase-orders-feature.xml'
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../testreports/hcui-purchase-orders-feature/coverage'),
      thresholds: {
        emitWarning: true,
        global: {
          functions: 99,
          statements: 99,
          branches: 99,
          lines: 99
        }
      }
    }
  });
};
