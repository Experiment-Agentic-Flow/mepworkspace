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
      outputDir: '../../../../../../testreports/ecui-twineui-work-breakdown-structures-feature',
      outputFile: 'ecui-twineui-work-breakdown-structures-feature.xml'
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../../../testreports/ecui-twineui-work-breakdown-structures-feature/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 85,
          branches: 80,
          functions: 89,
          lines: 85
        }
      }
    }
  });
};
