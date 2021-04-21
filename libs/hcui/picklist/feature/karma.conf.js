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
      outputDir: '../../../../testreports/hcui-picklist-feature',
      outputFile: 'hcui-picklist-feature.xml'
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../testreports/hcui-picklist-feature/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 90,
          branches: 90,
          functions: 90,
          lines: 90,
        }
      }
    }
  });
};
