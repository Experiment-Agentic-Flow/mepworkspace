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
      outputDir: '../../../../../../testreports/ecui-twineui-formula-engine-data-access',
      outputFile: 'ecui-twineui-formula-engine-data-access.xml'
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../../../testreports/ecui-twineui-formula-engine-data-access/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 85,
          branches: 85,
          functions: 0,
          lines: 83
        }
      }
    }
  });
};
