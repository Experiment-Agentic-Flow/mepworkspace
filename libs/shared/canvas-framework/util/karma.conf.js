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
      outputDir: '../../../../testreports/shared-canvas-framework-util',
      outputFile: 'shared-canvas-framework-util.xml'
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../testreports/shared-canvas-framework-util/coverage'),
      thresholds: {
        emitWarning: true,
        global: {
          statements: 15,
          branches: 15,
          functions: 15,
          lines: 15,
        }
      }
    }
  });
};
