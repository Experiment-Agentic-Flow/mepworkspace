// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
<<<<<<<< HEAD:libs/shared/platform/gainsight/model/karma.conf.js
const getBaseKarmaConfig = require('../../../../../karma.conf');
========
const getBaseKarmaConfig = require('../../karma.conf');
>>>>>>>> develop:apps/content-command-portal/karma.conf.js

module.exports = function (config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    junitReporter: {
      ...baseConfig.junitReporter,
<<<<<<<< HEAD:libs/shared/platform/gainsight/model/karma.conf.js
      outputDir: '../../../../../testreports/shared-platform-gainsight-model',
      outputFile: 'shared-platform-gainsight-model.xml',
    },
    coverageReporter: {
      ...baseConfig.coverageReporter,
      dir: join(__dirname, '../../../../../testreports/shared-platform-gainsight-model/coverage'),
========
      outputDir: '../../testreports/content-command-portal',
      outputFile: 'content-command-portal.xml',
    },
    coverageReporter: {
      ...baseConfig.coverageReporter,
      dir: join(__dirname, '../../testreports/content-command-portal/coverage'),
>>>>>>>> develop:apps/content-command-portal/karma.conf.js
      check: {
        emitWarning: false,
        global: {
          statements: 100,
          branches: 100,
          functions: 100,
          lines: 100,
        },
      },
    },
  });
};
