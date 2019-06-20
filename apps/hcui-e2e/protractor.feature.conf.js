// Protractor configuration file, see link for more information
// https://github.com/angular/protractor/blob/master/lib/config.ts

const { SpecReporter } = require('jasmine-spec-reporter');
var Jasmine2HtmlReporter = require('protractor-jasmine2-html-reporter');

// load params defined in .env file into environment variables for a local environment. All other environments (dev, stg, prod) will define these variables during the build.
var result = require('dotenv').config({ path: './apps/hcui-e2e/.env', debug: true });
if (result.error) {
  throw result.error
}

exports.config = {
  allScriptsTimeout: 60000,
  specs: [
    // './src/**/spec1-grid-tests.e2e-spec.ts',
    // './src/**/spec2-roll-up-same-items-tests.e2e-spec.ts',
    //'./src/**/spec3-net-price-column-tests.e2e-spec.ts'
    //'./src/**/spec3-changing-grouping-by-columns-tests.e2e-spec.ts',
    //'./src/**/spec4-net-price-change-discount-multiplier-and-total-price-calculation-tests.e2e-spec.ts'
    //'./src/**/spec5-discount-multiplier-column-tests.e2e-spec.ts',
    //'./src/**/spec6-discount-multiplier-change-net-price-and-total-price-calculation-tests.e2e-spec.ts'
    //'./src/**/spec7-labor-column-tests.e2e-spec.ts',
    //'./src/**/spec8-labor-change-total-labor-calculation-tests.e2e-spec.ts',
    //'./src/**/spec9-project-total-when-net-price-changed-tests-on-ungroup-items.e2e-spec.ts'
    //'./src/**/spec10-project-total-and-discount-multiplier-change-tests-on-ungrouped-items.e2e-spec.ts',
    //'./src/**/spec11-labor-total-on-footer-tests.e2e-spec.ts'
    //'./src/**/ungrouped-priced-items-tests/spec12-export-tests.e2e-spec.ts',
    // './src/**/spec13-search-tests.e2e-spec.ts',
    //  './src/**/spec14-apply-discount-multiplier-button-UI-tests.e2e-spec.ts',
    //'./src/**/spec15-apply-discount-multiplier-calculation-tests.e2e-spec.ts',
    // './src/**/spec16-apply-discount-multiplier-pop-up-UI-tests.e2e-spec.ts',
    //  './src/**/spec17-page-footer-tests.e2e-spec.ts',
    // './src/**/spec18-missing-labor-warning-tests.e2e-spec.ts',
    //'./src/**/spec19-missing-net-price-warning-tests.e2e-spec.ts'   //1 failing test
    //'./src/**/spec20-edited-values-saving-tests.e2e-spec.ts',
    //'./src/**/spec21-export-button-tests.e2e-spec.ts',
    //'./src/**/spec22-adding-priced-items-from-takeoff-tests.e2e-spec.ts',
    //'./src/**/spec23-updating-priced-items-from-takeoff-tests.e2e-spec.ts'
    //'./src/**/spec24-updating-items-with-changed-netPrice-DM-from-takeoff-tests.e2e-spec.ts'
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
  ],
  suites: {
    Drawings: './src/**/drawings/specs/*.e2e-spec.ts',
    Estimates: './src/**/estimates/specs/*.e2e-spec.ts',
    Common: './src/**/common/specs/*.e2e-spec.ts',
    PricedItems: './src/**/pricedItems/specs/**/*.e2e-spec.ts',
    //GroupedPricedItems: './src/**/pricedItems/specs/grouped-priced-items-tests/*.e2e-spec.ts',
    //UngroupedPricedItems: './src/**/pricedItems/specs/ungrouped-priced-items-tests/*.e2e-spec.ts',
    //GroupedPricedItems: './src/**/pricedItems/specs/grouped-priced-items-tests/*.e2e-spec.ts',
    //QuotedItems: './src/**/quotedItems/specs/*.e2e-spec.ts',
  },
  capabilities: {
    'browserName': 'chrome',
    chromeOptions: {
      args: [
        "--disable-gpu",
        "--window-size=1920,1080",
        "--window-size=1280,1024"//, "--headless"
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
    jasmine.getEnv().addReporter(new SpecReporter({ spec: { displayStacktrace: true } }));
    jasmine.getEnv().addReporter(new Jasmine2HtmlReporter({ savePath: process.env.E2E_REPORTS_PATH, displayStacktrace: true }));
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
      customerId: process.env.E2E_USER_CUSTOMER_ID,
    }
  },
};