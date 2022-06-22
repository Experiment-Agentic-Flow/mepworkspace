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
      outputDir: '../../../../testreports/hcui-automatic-fittings-data-access',
      outputFile: 'hcui-automatic-fittings-data-access.xml'
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../testreports/hcui-automatic-fittings-data-access/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 97,
          branches: 93,
          functions: 100,
          lines: 97
        }
      }
    },
  });
};
