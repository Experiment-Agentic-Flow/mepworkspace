// Protractor configuration file, see link for more information
// https://github.com/angular/protractor/blob/master/lib/config.ts

let HtmlReporter = require('protractor-beautiful-reporter');
const { SpecReporter } = require('jasmine-spec-reporter');
//var Jasmine2HtmlReporter = require('protractor-jasmine2-html-reporter');

// load params defined in .env file into environment variables for a local environment. 
var result = require('dotenv').config({ path: './apps/hcui-e2e/.env' });
if (result.error) {
  throw result.error
}

exports.config = {
  allScriptsTimeout: 60000,
  specs: [
    // './src/**/spec01-add-schedule-items-tests.e2e-spec.ts',
    // './src/**/spec02-add-item-types-tests.e2e-spec.ts',
    // './src/**/closeout/specs/*.e2e-spec.ts',
    //'./src/**/spec03-changing-grouping-by-columns-tests.e2e-spec.ts',
    // './src/**/spec07-total-price-summary-and-multi-level-grouping-tests.e2e-spec.ts',
    // './src/**/spec08-total-labor-summary-and-multi-level-grouping-tests.e2e-spec.ts',
    // './src/**/spec09-ungrouping-tests.e2e-spec.ts',
    // './src/**/spec1*.e2e-spec.ts'
    './src/**/ungrouped-priced-items-tests/*.e2e-spec.ts',
    //'./src/**/spec03-remove-system-tests.e2e-spec.ts',
  ],

   suites: {
    Common: './src/**/common/specs/*.e2e-spec.ts',
    Drawings:  './src/**/drawings/specs/*.e2e-spec.ts',
    UngroupedPricedItems: './src/**/grouped-priced-items-tests/*.e2e-spec.ts',
    GroupedPricedItems: './src/**/ungrouped-priced-items-tests/*.e2e-spec.ts',
    Estimates: './src/**/estimates/specs/*.e2e-spec.ts',
  },

  capabilities: {
    'browserName': 'chrome',
    'shardTestFiles': false,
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
  baseUrl: process.env.E2E_BASE_URL,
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
    
    jasmine.getEnv().addReporter(new SpecReporter({ spec: { displayStacktrace: true } }));
    //jasmine.getEnv().addReporter(new Jasmine2HtmlReporter({ savePath: process.env.E2E_REPORTS_PATH, displayStacktrace: true }));

    jasmine.getEnv().addReporter(new HtmlReporter({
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
    seedLogin: {
      username: process.env.E2E_SEED_USER_NAME,
      password: process.env.E2E_SEED_USER_PWD,      
      customerId: process.env.E2E_SEED_USER_CUSTOMER_ID
    }
  },
};