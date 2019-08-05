// Protractor configuration file, see link for more information
// https://github.com/angular/protractor/blob/master/lib/config.ts

const { SpecReporter } = require('jasmine-spec-reporter');
//var Jasmine2HtmlReporter = require('protractor-jasmine2-html-reporter');
let HtmlReporter = require('protractor-beautiful-reporter');

// load params defined in .env file into environment variables for a local environment. All other environments (dev, stg, prod) will define these variables during the build.
var result = require('dotenv').config({ path: './apps/hcui-e2e/.env' });
if (result.error) {
  throw result.error
}

exports.config = {
  allScriptsTimeout: 60000,
  specs: [
    // // Intermittent failures need to be fixed.
    //'./src/**/drawings/*/spec3-*.e2e-spec.ts',
     //'./src/**/drawings/*/spec4-*.e2e-spec.ts',
    // './src/**/drawings/*/spec5-*.e2e-spec.ts',
    // './src/**/drawings/*/spec7-*.e2e-spec.ts',
    // './src/**/drawings/*/spec11-*.e2e-spec.ts',
    
    //'./src/**/*/filtering-estimates-tests.e2e-spec.ts',
    //'./src/**/*/busy-indicator-tests.e2e-spec.ts',
    //'./src/**/*/navigation-header-estimate-name.e2e-spec.ts',
    //'./src/**/*/secondary-navigation-on-estimates-page-tests.e2e-spec.ts'

    // // Broken due to conversion bug.
    // './src/**/drawings/*/spec6-*.e2e-spec.ts',
    // //'./src/**/drawings/*/spec13-*.e2e-spec.ts', // Single it.
    // './src/**/drawings/*/spec15-*.e2e-spec.ts',
    // './src/**/drawings/*/spec20-*.e2e-spec.ts',
  ],

  suites: {
    Common : './src/**/common/specs/*.e2e-spec.ts',
    Drawings :  './src/**/drawings/specs/*.e2e-spec.ts',
    //PricedItems: './src/**/pricedItems/specs/**/*.e2e-spec.ts',
    //UnGroupedPricedItems: './src/**/pricedItems/specs/ungrouped-priced-items-tests/*.e2e-spec.ts',
    //GroupedPricedItems: './src/**/pricedItems/specs/grouped-priced-items-tests/*.e2e-spec.ts'
    //QuotedItems : './src/**/quotedItems/specs/*.e2e-spec.ts',
    Estimates : './src/**/estimates/specs/*.e2e-spec.ts',
    

    // Rich
    // testSuiteHCUI: [
    //   './specs/logon.e2e-spec.ts',
    //   './specs/create-estimate.e2e-spec.ts',
    //   './specs/edit-estimate.e2e-spec.ts',
    //   './specs/delete-estimate.e2e-spec.ts',
    //   './specs/delete-all-auotmation-estimates.e2e-spec.ts',
    //   './specs/upload-single-drawing.e2e-spec.ts',
    //   './specs/verify-company-name.e2e-spec.ts',
    //   './specs/verify-user-name.e2e-spec.ts',
    //   './specs/add-system.e2e-spec.ts',
    //   './specs/add-system-color-picker.e2e-spec.ts',
    //   './specs/add-system-rename.e2e-spec.ts',
    //   './specs/add-system-delete-picklist.e2e-spec.ts',
    //   './specs/add-system-cancel.e2e-spec.ts',
    //   './specs/add-system-change-picklist.e2e-spec.ts',
    //   './specs/add-system-add-picklist.e2e-spec.ts',
    //   './specs/add-system-create-system-save.e2e-spec.ts',
    //   './specs/add-system-create-system-cancel.e2e-spec.ts',
    //   './specs/add-system-create-system-missing-info.e2e-spec.ts',
    //   './specs/add-system-next-begin-takeoff.e2e-spec.ts',
    //   './specs/add-system-delete-picklist-cancel.e2e-spec.ts',
    //   './specs/add-system-remove-system.e2e-spec.ts',
    //   './specs/add-system-cancel-remove-system.e2e-spec.ts',
    //   './specs/closeout-labor.e2e-spec.ts',
    //   './specs/closeout-labor-direct-labor.e2e-spec.ts',
    //   './specs/closeout-labor-direct-labor-blended-rate-switch-use.e2e-spec.ts',
    //   './specs/closeout-labor-direct-labor-crew-rate-default-option.e2e-spec.ts',
    //   './specs/closeout-labor-direct-labor-crew-rate-switch-use.e2e-spec.ts',
    //   './specs/closeout-labor-direct-labor-crew-rate-switch-cancel.e2e-spec.ts',*/
    //   './specs/add-system-edit-system-cancel.e2e-spec.ts'
    // ],
  },

  capabilities: {
    'browserName': 'chrome',
    'shardTestFiles': false,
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
  //SELENIUM_PROMISE_MANAGER: false,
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
    jasmine.getEnv().addReporter(new SpecReporter({ spec: { displayStacktrace: true } }));
    //jasmine.getEnv().addReporter(new Jasmine2HtmlReporter({ savePath: process.env.E2E_REPORTS_PATH, displayStacktrace: true }));
    //jasmine.getEnv().throwOnExpectationFailure(true);
    jasmine.getEnv().addReporter(new HtmlReporter({

      baseDirectory: './apps/hcui-e2e/reports',

      displayStacktrace: 'all'

    }).getJasmine2Reporter());
  },
  params: {
    login: {
      username: process.env.E2E_USER_NAME,
      password: process.env.E2E_USER_PWD,
      customerName: process.env.E2E_USER_CUSTOMER_NAME
    },
    seedLogin: {
      username: process.env.E2E_SEED_USER_NAME,
      password: process.env.E2E_SEED_USER_PWD,
      customerId: process.env.E2E_SEED_USER_CUSTOMER_ID
    }
  },
};