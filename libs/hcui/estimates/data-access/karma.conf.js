// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../../../karma.conf');

module.exports = function(config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    junitReporter: {
      outputDir: '../../../../testreports/hcui-estimates-data-access',
      outputFile: 'hcui-estimates-data-access.xml',
      suite: '',
      useBrowserName: false,
      nameFormatter: undefined,
      classNameFormatter: undefined,
      properties: {},
      xmlVersion: null
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      reports: ['html', 'lcovonly', 'clover', 'text-summary'],
      'report-config': {
        html: {
          subdir: 'html'
        }
      },
      dir: join(__dirname, '../../../../testreports/hcui-estimates-data-access/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 75,
          branches: 71,
          functions: 67,
          lines: 74
        }
      }
    },
    reporters: ['progress', 'junit', 'kjhtml', 'verbose']
  });
};
