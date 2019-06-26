// Protractor configuration file, see link for more information
// https://github.com/angular/protractor/blob/master/lib/config.ts

//const { SpecReporter } = require('jasmine-spec-reporter');
//var Jasmine2HtmlReporter = require('protractor-jasmine2-html-reporter');
let HtmlReporter = require('protractor-beautiful-reporter');

// load params defined in .env file into environment variables for a local environment. All other environments (dev, stg, prod) will define these variables during the build.
var result = require('dotenv').config({ path: './apps/hcui-e2e/.env', debug: true });
if (result.error) {
  throw result.error
}

exports.config = {
  allScriptsTimeout: 60000,
  specs: [
<<<<<<< HEAD
    // './src/**/spec1-grid-tests.e2e-spec.ts',
    // './src/**/spec2-roll-up-same-items-tests.e2e-spec.ts',
    //'./src/**/spec3-changing-grouping-by-columns-tests.e2e-spec.ts',
    //'./src/**/spec4-total-price-summary-and-project-total-tests.e2e-spec.ts',
    //'./src/**/spec5-total-labor-summary-tests.e2e-spec.ts',  
    //'./src/**/spec6-multi-level-grouping-by-columns-tests.e2e-spec.ts'
    //'./src/**/spec7-total-price-summary-and-multi-level-grouping-tests.e2e-spec.ts',
    //'./src/**/spec8-total-labor-summary-and-multi-level-grouping-tests.e2e-spec.ts',
    //'./src/**/spec9-ungrouping-tests.e2e-spec.ts',
    //'./src/**/spec10-ungrouping-and-total-price-summary-project-total-tests.e2e-spec.ts',
    //'./src/**/spec11-ungrouping-and-total-labor-summary-labor-total-tests.e2e-spec.ts',
    // './src/**/spec12-export-tests.e2e-spec.ts',
    // './src/**/spec13-export-total-price-summary-tests.e2e-spec.ts',
    // './src/**/spec14-export-total-labor-summary-tests.e2e-spec.ts'
  //  './src/**/spec22-adding-priced-items-from-takeoff-tests.e2e-spec.ts',
  //   './src/**/spec23-updating-priced-items-from-takeoff-tests.e2e-spec.ts',
  //   './src/**/spec24-updating-items-with-changed-netPrice-DM-from-takeoff-tests.e2e-spec.ts'
  './src/**/spec19-no-drawing-full-page-takeoff-sheet-tests.e2e-spec.ts',
  './src/**/spec18-continue-without-drawing-tests.e2e-spec.ts'
=======
    // './src/**/spec1-grid-tests.e2e-spec.ts'
>>>>>>> develop
  ],

  suites: {
    Drawings: './src/**/drawings/specs/*.e2e-spec.ts',
    Estimates: './src/**/estimates/specs/*.e2e-spec.ts',
    Common: './src/**/common/specs/*.e2e-spec.ts',
    PricedItems: './src/**/pricedItems/specs/**/*.e2e-spec.ts',
    GroupedPricedItems: './src/**/pricedItems/specs/grouped-priced-items-tests/*.e2e-spec.ts',
    UngroupedPricedItems: './src/**/pricedItems/specs/ungrouped-priced-items-tests/*.e2e-spec.ts'
  },

  capabilities: {
    'browserName': 'chrome',
    'shardTestFiles': true,
    'maxInstances': 1,
    chromeOptions: {
      args: [
        "--disable-gpu",
        '--start-maximized'
        //"--window-size=1920,1084", "--headless"
        //"--window-size=1280,1024", "--headless"
      ]
    },
  },
  directConnect: true,
  baseUrl: process.env.E2E_BASE_URL,
  framework: 'jasmine',
  jasmineNodeOpts: {
    showColors: true,
    defaultTimeoutInterval: 250000,
    print: function () {

    }
  },
  onPrepare() {
    require('ts-node').register({
      project: require('path').join(__dirname, './tsconfig.e2e.json')
    });
    //jasmine.getEnv().addReporter(new SpecReporter({ spec: { displayStacktrace: true } }));
    //jasmine.getEnv().addReporter(new Jasmine2HtmlReporter({ savePath: process.env.E2E_REPORTS_PATH, displayStacktrace: true }));
    //jasmine.getEnv().throwOnExpectationFailure(true);
    jasmine.getEnv().addReporter(new HtmlReporter( {

      baseDirectory: './apps/hcui-e2e/reports',

      displayStacktrace: 'all'
      
    }).getJasmine2Reporter());
  },
  params: {
    //HCUI_url: 'https://dev-hcui.trimbleplatform.ninja',
    //HCUI_url: this.baseUrl,
    //HCUI_url: 'https://stg-hcui.trimbleplatform.ninja',
    login: {
      username: process.env.E2E_USER_NAME,
      password: process.env.E2E_USER_PWD,
      customerId: process.env.E2E_USER_CUSTOMER_ID
    },
    seedLogin: {
      username: process.env.E2E_SEED_USER_NAME,
      password: process.env.E2E_SEED_USER_PWD,
      customerId: process.env.E2E_USER_CUSTOMER_ID,
    }
  },
};