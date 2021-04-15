// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../../../karma.conf');

module.exports = function(config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    junitReporter: {
      outputDir: '../../../../testreports/hcui-estimate-takeoff-feature',
      outputFile: 'hcui-estimate-takeoff-feature.xml',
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
      dir: join(__dirname, '../../../../testreports/hcui-estimate-takeoff-feature/coverage'),
      thresholds: {
        emitWarning: true,
        global: {
          statements: 100,
          branches: 85,
          functions: 100,
          lines: 100
        }
      }
    },
    reporters: ['progress', 'junit', 'kjhtml', 'verbose']
  });
};
