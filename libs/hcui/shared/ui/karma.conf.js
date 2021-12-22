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
      outputDir: '../../../../testreports/hcui-shared-ui',
      outputFile: 'hcui-shared-ui.xml'
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../testreports/hcui-shared-ui/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 99,
          branches: 96,
          functions: 96,
          lines: 98
        }
      }
    }
  });
};
