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
    coverageReporter: {
      ...baseConfig.coverageReporter,
      dir: join(__dirname, '../../../../testreports/shared-canvas-framework-util/coverage'),
      check: {
        global: {
          statements: 82,
          branches: 78,
          functions: 84,
          lines: 82,
        }
      }
    }
  });
};
