/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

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
      outputDir: join(__dirname, '../../../../testreports/teklamep-quickconnector-shell'),
      outputFile: 'teklamep-quickconnector-shell.xml',
    },
    coverageReporter: {
      ...baseConfig.coverageReporter,
      dir: join(__dirname, '../../../../testreports/teklamep-quickconnector-shell/coverage'),
      check: {
        emitWarning: false,
        global: {
          statements: 94,
          branches: 93,
          functions: 93,
          lines: 94,
        },
      },
    },
  });
};
