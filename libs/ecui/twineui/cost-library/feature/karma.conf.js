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
      outputDir: '../../../../../testreports/ecui-twineui-cost-library-feature',
      outputFile: 'ecui-twineui-cost-library-feature.xml'
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../../../testreports/ecui-twineui-cost-library-feature/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 75,
          branches: 67,
          functions: 75,
          lines: 75
        }
      }
    }
  });
};
