// Protractor configuration file, see link for more information
// https://github.com/angular/protractor/blob/master/lib/config.ts

let HtmlReporter = require('protractor-beautiful-reporter');

// load params defined in .env file into environment variables for a local environment. 
var result = require('dotenv').config({ path: './apps/hcui-e2e/.env' });
if (result.error) {
  throw result.error
}

exports.config = {
  allScriptsTimeout: 60000,
  specs: [
    
    './sampleScripts/**/spec1-create-cost-library-test.e2e-spec.ts'

  ],

  suites: {
    testSuiteTwineUI: './sampleScripts/**/spec1-create-cost-library-test.e2e-spec.ts',
    
  },

  capabilities: {
    'browserName': 'chrome',
    'shardTestFiles': true,
    'maxInstances': 1,
    'goog:chromeOptions': {
      w3c: false,
      //w3c: true,
      args: [
        "--disable-gpu",
        '--start-maximized'
        //'--headless'
      ]
    },
  },
  directConnect: true,
  baseUrl: 'https://dev-twine.trimbleplatform.ninja/',
  framework: 'jasmine',

  SELENIUM_PROMISE_MANAGER: false,
  //SELENIUM_PROMISE_MANAGER: true,

  jasmineNodeOpts: {
    showColors: true,
    defaultTimeoutInterval: 2500000,
    print: function () {

    }
  },
  onPrepare() {
    require('ts-node').register({
      project: require('path').join(__dirname, './tsconfig.e2e.json')
    });
    
    jasmine.getEnv().addReporter(new HtmlReporter( {
       baseDirectory: './apps/hcui-e2e/reports',
       displayStacktrace: 'all'
      
    }).getJasmine2Reporter());
  },
  params: {
    login: {
      username: process.env.E2E_USER_NAME,
      password: process.env.E2E_USER_PWD,
      customerId: process.env.E2E_USER_CUSTOMER_ID
    },
  },
};