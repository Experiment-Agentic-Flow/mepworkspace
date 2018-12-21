// Protractor configuration file, see link for more information
// https://github.com/angular/protractor/blob/master/lib/config.ts

const { SpecReporter } = require('jasmine-spec-reporter');
var Jasmine2HtmlReporter = require('protractor-jasmine2-html-reporter');

exports.config = {
  allScriptsTimeout: 60000,
  specs: [
      './src/**/*.e2e-spec.ts'
      //'./src/**/navigation-center.e2e-spec.ts',
      //'./src/**/delete-drawings-tests.e2e-spec.ts',
      //'./src/**/delete-multiple-drawings-tests.e2e-spec.ts',
      //'./src/**/upload-single-file-tests.e2e-spec.ts',
      //'./src/**/edit-drawing-tests.e2e-spec.ts',
      //'./src/**/upload-single-file-tests.e2e-spec.ts',
      //'./src/**/preview-multi-page-file-tests.e2e-spec.ts',
      //'./src/**/drawing-conversion-tests.e2e-spec.ts'
  ],
  capabilities: {
    'browserName': 'chrome',
     chromeOptions: {
      args: [
      ]
    },
  },
  directConnect: true,
  //baseUrl: 'http://localhost:4200',
  framework: 'jasmine',
  jasmineNodeOpts: {
    showColors: true,
    defaultTimeoutInterval: 250000,
    print: function() {

    }
  },
  onPrepare() {
    require('ts-node').register({
      project: require('path').join(__dirname, './tsconfig.e2e.json')
    });
    jasmine.getEnv().addReporter(new SpecReporter({ spec: { displayStacktrace: true } }));
    jasmine.getEnv().addReporter(new Jasmine2HtmlReporter({ savePath: './apps/hcui-e2e/reports/', displayStacktrace: true }));
  },
  params: {
    //url: 'https://dev-hcui.trimbleplatform.ninja'  
    url : 'http://localhost:4200'     
  },
};