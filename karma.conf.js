// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { constants } = require('karma');
const puppeteer = require('puppeteer');
const fs = require('fs');
const nodePath = require('path');

/**
 * Karma middleware: handles POST /write-fixture to write JSON data to disk.
 * Endpoint body: { filename: string, content: string }
 * Output directory: <workspace>/testreports/estimate-output/
 */
function fileWriterMiddleware(logger) {
  const log = logger.create('middleware:file-writer');
  return function (request, response, next) {
    if (request.method !== 'POST' || request.url !== '/write-fixture') {
      return next();
    }
    let body = '';
    request.on('data', (chunk) => {
      body += chunk;
    });
    request.on('end', () => {
      try {
        const { filename, content } = JSON.parse(body);
        const safe = String(filename).replace(/[^a-zA-Z0-9\-_.]/g, '_');
        const outputDir = nodePath.join(__dirname, 'testreports', 'estimate-output');
        fs.mkdirSync(outputDir, { recursive: true });
        const outFile = nodePath.join(outputDir, safe + '.json');
        fs.writeFileSync(outFile, content, 'utf8');
        log.info('Written: ' + outFile);
        response.writeHead(200, { 'Content-Type': 'application/json' });
        response.end(JSON.stringify({ ok: true, file: outFile }));
      } catch (e) {
        log.error('file-writer error: ' + e.message);
        response.writeHead(500, { 'Content-Type': 'application/json' });
        response.end(JSON.stringify({ ok: false, error: e.message }));
      }
    });
  };
}
fileWriterMiddleware.$inject = ['logger'];

process.env.CHROME_BIN = puppeteer.executablePath();

module.exports = (libPath) => {
  // 'scope/name/type' default value which will be used in case it was not provided a libPath (this value will be overwritten in libraries where karma.conf has not been modified)
  // we can throw an error if we update all the karma.conf files instead of the default value
  // we don't have to update all the karma files at once
  const path = libPath || 'scope/name/type';

  // determine route path relative to library. It adds "../" for each directory it needs to go back
  const dirCount = [...path].reduce((acc, x) => (x === '/' ? acc + 1 : acc), 0); // counts the / in the path
  let dirPrefix = '../../';
  for (let i = 0; i < dirCount; i++) {
    dirPrefix += '../';
  }

  const name = path.replaceAll('/', '-');
  const outputDir = `${dirPrefix}/testreports/${name}`;
  const outputFile = `${name}.xml`;
  const coverageDir = `${outputDir}/coverage`;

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
      { 'middleware:file-writer': ['factory', fileWriterMiddleware] },
    ],
    middleware: ['file-writer'],
    client: {
      jasmine: {
        timeoutInterval: 10 /* seconds */ * 1000,
        //seed: '04793',
      },
      clearContext: false, // leave Jasmine Spec Runner output visible in browser
    },

    junitReporter: {
      outputDir,
      outputFile,
      suite: '',
      useBrowserName: false,
      nameFormatter: undefined,
      classNameFormatter: undefined,
      properties: {},
      xmlVersion: null,
    },

    coverageReporter: {
      dir: coverageDir,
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
    browserNoActivityTimeout: 2 /* minutes */ * 60 * 1000,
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
