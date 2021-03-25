/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../../../../karma.conf');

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
      outputDir: join(__dirname, '../../../../../testreports/teklamep-shared-utils-helpers'),
      outputFile: 'teklamep-shared-utils-helpers.xml'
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
      dir: join(__dirname, '../../../../../testreports/teklamep-shared-utils-helpers/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 98,
          branches: 97,
          functions: 100,
          lines: 98
        }
      }
    }
  });
};
