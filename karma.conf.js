// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { constants } = require('karma');
const puppeteer = require('puppeteer');

process.env.CHROME_BIN = puppeteer.executablePath();

module.exports = () => {
  return {
    basePath: '',
    frameworks: ['jasmine', '@angular-devkit/build-angular'],
    plugins: [
      require('karma-jasmine'),
      require('karma-chrome-launcher'),
      require('karma-jasmine-html-reporter'),
      require('karma-coverage'),
      require('karma-verbose-reporter'),
      require('karma-junit-reporter'),
      require('karma-jasmine-order-reporter'),
      require('@angular-devkit/build-angular/plugins/karma'),
    ],
    client: {
      jasmine: {
        //seed: '04793',
      },
      clearContext: false, // leave Jasmine Spec Runner output visible in browser
    },

    junitReporter: {
      outputDir: 'testreports',
      outputFile: 'appname.xml',
      suite: '',
      useBrowserName: false,
      nameFormatter: undefined,
      classNameFormatter: undefined,
      properties: {},
      xmlVersion: null,
    },

    coverageReporter: {
      dir: 'testreports/appname/coverage',
      subdir: '.',
      reporters: [{ type: 'html' }, { type: 'lcovonly' }, { type: 'clover' }, { type: 'text-summary' }],
      'report-config': {
        html: {
          subdir: 'html',
        },
      },

      skipFilesWithNoCoverage: true,
      check: {
        emitWarning: false,
        global: {
          statements: 85,
          branches: 85,
          functions: 85,
          lines: 85,
        },
      },
    },
    reporters: ['progress', 'junit', 'coverage', 'jasmine-order'],
    port: 9876,
    colors: true,
    logLevel: constants.LOG_INFO,
    autoWatch: true,
    browserNoActivityTimeout: 60000,
    failOnEmptyTestSuite: true,
    singleRun: false,
    captureTimeout: 120000,
    browserDisconnectTolerance: 1,
    browserDisconnectTimeout: 200000,
    browserSocketTimeout: 8 * 60 * 40000,
    pingTimeout: 8 * 60 * 40000,
    browsers: ['ChromeHeadless'],
    customLaunchers: {
      ChromeHeadless: {
        base: 'Chrome',
        flags: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--headless',
          '--disable-gpu',
          '--remote-debugging-port=9222',
          '--disable-dev-shm-usage',
        ],
      },
    },
  };
};
