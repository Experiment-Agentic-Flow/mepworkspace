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
      suite: '',
      useBrowserName: false,
      nameFormatter: undefined,
      classNameFormatter: undefined,
      properties: {},
      xmlVersion: null,
      outputDir: join(__dirname, '../../../../testreports/teklamep-elementselector-util'),
      outputFile: 'teklamep-elementselector-util.xml'
    },
    reporters: ['progress', 'junit', 'kjhtml', 'verbose'],

    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      reports: ['html', 'lcovonly', 'clover', 'text-summary'],
      'report-config': {
        html: {
          subdir: 'html'
        }
      },
      dir: join(__dirname, '../../../../testreports/teklamep-elementselector-util/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 96,
          branches: 87,
          functions: 85,
          lines: 96
        }
      }
    }
  });
};
