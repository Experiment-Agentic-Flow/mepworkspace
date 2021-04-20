// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../../../karma.conf');

module.exports = function (config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    junitReporter: {
      ...baseConfig.junitReporter,
      outputDir: '../../../../testreports/hcui-procurement-lists-data-access',
      outputFile: 'hcui-procurement-lists-data-access.xml'
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../testreports/hcui-procurement-lists-data-access/coverage'),
      thresholds: {
        emitWarning: true,
        global: {
          functions: 88,
          statements: 96,
          branches: 100,
          lines: 96
        }
      }
    }
  });
};
