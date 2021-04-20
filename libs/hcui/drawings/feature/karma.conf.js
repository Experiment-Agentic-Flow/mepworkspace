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
      outputDir: '../../../../testreports/hcui-drawings-feature',
      outputFile: 'hcui-drawings-feature.xml'
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../testreports/hcui-drawings-feature/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 93,
          branches: 81,
          functions: 90,
          lines: 93,
        }
      }
    }
  });
};
