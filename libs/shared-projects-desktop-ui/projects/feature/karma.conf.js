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
      outputDir: '../../../../testreports/shared-projects-desktop-ui-projects-feature',
      outputFile: 'shared-projects-desktop-ui-ui-feature.xml'
    },
    coverageReporter: {
      ...baseConfig.coverageReporter,
      dir: join(__dirname, '../../../../testreports/shared-projects-desktop-ui-projects-feature/coverage'),
      check: {
        emitWarning: false,
        global: {
          statements: 98,
          branches: 97,
          functions: 96,
          lines: 98,
        }
      }
    },
  });
};
