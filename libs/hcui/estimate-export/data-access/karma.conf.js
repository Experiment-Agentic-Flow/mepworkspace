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
      outputDir: '../../../../testreports/hcui-estimate-export-data-access',
      outputFile: 'hcui-estimate-export-data-access.xml'
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../testreports/hcui-estimate-export-data-access/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 89,
          branches: 73,
          functions: 88,
          lines: 88
        }
      }
    }
  });
};
