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
      outputDir: join(__dirname, '../../../../testreports/teklamep-elementselector-util'),
      outputFile: 'teklamep-elementselector-util.xml',
    },
    coverageReporter: {
      ...baseConfig.coverageReporter,
      dir: join(__dirname, '../../../../testreports/teklamep-elementselector-util/coverage'),
      check: {
        emitWarning: false,
        global: {
          statements: 94,
          branches: 87,
          functions: 95,
          lines: 95,
        },
      },
    },
  });
};
