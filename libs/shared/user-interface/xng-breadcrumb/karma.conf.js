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
      outputDir: '../../../../testreports/shared-user-interface-xng-breadcrumb',
      outputFile: 'shared-user-interface-xng-breadcrumb.xml'
    },
    coverageReporter: {
      ...baseConfig.coverageReporter,
      dir: join(__dirname, '../../../../testreports/shared-user-interface-xng-breadcrumb/coverage'),
      check: {
        emitWarning: false,
        global: {
          statements: 36,
          branches: 15,
          functions: 33,
          lines: 37,
        }
      }},
  });
};
