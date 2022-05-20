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
    outputDir: '../../../../../testreports/ecui-shared-components',
    outputFile: 'ecui-shared-components.xml'
  },
  coverageIstanbulReporter: {
    ...baseConfig.coverageIstanbulReporter,
    dir: join(__dirname, '../../../../../testreports/ecui-shared-components/coverage'),
    thresholds: {
      emitWarning: false,
      global: {
        statements: 50,
        branches: 50,
        functions: 50,
        lines: 50
      }
    }
  }
});
};
