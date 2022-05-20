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
      outputDir: '../../../../../../testreports/ecui-twineui-projects-feature',
      outputFile: 'ecui-twineui-projects-feature.xml'
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../../../testreports/ecui-twineui-projects-feature/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 65,
          branches: 50,
          functions: 65,
          lines: 65
        }
      }
    }
  });
};
