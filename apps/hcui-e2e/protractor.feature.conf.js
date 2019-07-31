// Protractor configuration file, see link for more information
// https://github.com/angular/protractor/blob/master/lib/config.ts

//let HtmlReporter = require('protractor-beautiful-reporter');
const { SpecReporter } = require('jasmine-spec-reporter');
var Jasmine2HtmlReporter = require('protractor-jasmine2-html-reporter');

// load params defined in .env file into environment variables for a local environment. 
var result = require('dotenv').config({ path: './apps/hcui-e2e/.env' });
if (result.error) {
  throw result.error
}

exports.config = {
  allScriptsTimeout: 60000,
  specs: [
    //'./src/**/tile-thumbnail-tests.e2e-spec.ts'
    //'./src/**/spec14-blank-drawing-name-tests.e2e-spec.ts',
    './src/**/spec1-select-group-box-tests.e2e-spec.ts',
    './src/**/spec2-grid-tests-when-items-are-grouped.e2e-spec.ts',
    './src/**/spec3-changing-grouping-by-columns-tests.e2e-spec.ts',
    './src/**/spec4-total-price-summary-and-project-total-tests.e2e-spec.ts',
    './src/**/spec5-total-labor-summary-tests.e2e-spec.ts',
    './src/**/spec6-multi-level-grouping-by-columns-tests.e2e-spec.ts',
    './src/**/spec7-total-price-summary-and-multi-level-grouping-tests.e2e-spec.ts',
    './src/**/spec8-total-labor-summary-and-multi-level-grouping-tests.e2e-spec.ts',
    './src/**/spec9-ungrouping-tests.e2e-spec.ts',
    './src/**/spec10-ungrouping-and-total-price-summary-project-total-tests.e2e-spec.ts',
    './src/**/spec11-ungrouping-and-total-labor-summary-labor-total-tests.e2e-spec.ts',
    './src/**/spec12-export-tests.e2e-spec.ts',
    './src/**/spec13-export-total-price-summary-tests.e2e-spec.ts',
    './src/**/spec14-export-total-labor-summary-tests.e2e-spec.ts',
    //'./src/**/pricedItems/**/spec**.e2e-spec.ts'
    // Rich new
    //'./specs/logon.e2e-spec.ts'
    //'./specs/create-estimate.e2e-spec.ts'
    //'./specs/edit-estimate.e2e-spec.ts'
    //'./specs/delete-estimate.e2e-spec.ts'
    //'./specs/delete-all-auotmation-estimates.e2e-spec.ts'
    //'./specs/upload-single-drawing.e2e-spec.ts'
    //'./specs/verify-company-name.e2e-spec.ts'
    //'./specs/verify-user-name.e2e-spec.ts'
    //'./specs/add-system.e2e-spec.ts'
    //'./specs/add-system-color-picker.e2e-spec.ts'
    //'./specs/add-system-rename.e2e-spec.ts'
    //'./specs/add-system-delete-picklist.e2e-spec.ts'
    //'./specs/add-system-cancel.e2e-spec.ts'    
    //'./specs/add-system-change-picklist.e2e-spec.ts'
    //'./specs/add-system-add-picklist.e2e-spec.ts'
    //'./specs/add-system-create-system-save.e2e-spec.ts'
    //'./specs/add-system-create-system-cancel.e2e-spec.ts'
    //'./specs/add-system-create-system-missing-info.e2e-spec.ts'
    //'./specs/add-system-next-begin-takeoff.e2e-spec.ts'
    //'./specs/add-system-delete-picklist-cancel.e2e-spec.ts'
    //'./specs/add-system-remove-system.e2e-spec.ts'
    //'./specs/add-system-cancel-remove-system.e2e-spec.ts'
    //'./specs/closeout-labor.e2e-spec.ts'
    //'./specs/closeout-labor-direct-labor.e2e-spec.ts'
    //'./specs/closeout-labor-direct-labor-blended-rate-switch-use.e2e-spec.ts'
    //'./specs/closeout-labor-direct-labor-crew-rate-default-option.e2e-spec.ts'
    //'./specs/closeout-labor-direct-labor-crew-rate-switch-use.e2e-spec.ts'
    //'./specs/closeout-labor-direct-labor-crew-rate-switch-cancel.e2e-spec.ts'
    //'./specs/add-system-edit-system-cancel.e2e-spec.ts'
    //'./specs/closeout-labor-direct-labor-crew-rate-edit-values.e2e-spec.ts'
    //'./specs/closeout-labor-direct-labor-calculations-line-totals.e2e-spec.ts'
    //'./specs/closeout-labor-direct-labor-calculations-crew-cost-per-hour.e2e-spec.ts'
    //'./specs/closeout-labor-direct-labor-calculations-hours-total.e2e-spec.ts'
    //'./specs/closeout-labor-direct-labor-calculations-labor-cost-total.e2e-spec.ts'
    //'./specs/closeout-labor-direct-labor-footer-navigation-labor.e2e-spec.ts'
    //'./specs/closeout-labor-indirect-labor.e2e-spec.ts'
    //'./specs/closeout-labor-breakdown-factoring.e2e-spec.ts'
    //'./specs/closeout-labor-indirect-labor-add-indirect-labor.e2e-spec.ts'
    //'./specs/closeout-labor-indirect-labor-delete-indirect-labor.e2e-spec.ts'
    //'./specs/closeout-labor-indirect-labor-edit-description.e2e-spec.ts'
    //'./specs/closeout-labor-indirect-labor-total-indirect-labor-hours.e2e-spec.ts'
    //'./specs/closeout-labor-breakdown-factoring-add-system-breakdown.e2e-spec.ts'
    //'./specs/closeout-labor-breakdown-factoring-add-drawing-breakdown.e2e-spec.ts'
    //'./specs/closeout-labor-breakdown-factoring-delete-system-breakdown.e2e-spec.ts'
    //'./specs/closeout-labor-breakdown-factoring-delete-drawing-breakdown.e2e-spec.ts'


    // Shubhada
    //'./src/libs/drawings/specs/spec1-delete-drawings-tests.e2e-spec.ts'
    //'./src/libs/summary/pricedItems/specs/grouped-priced-items-tests/spec2-grid-tests-when-items-are-grouped.e2e-spec.ts',

  ],

  suites: {
    //Drawings:  './src/**/drawings/specs/*.e2e-spec.ts',
UngroupedPricedItems: './src/**/grouped-priced-items-tests/*.e2e-spec.ts',
    //GroupedPricedItems: './src/**/ungrouped-priced-items-tests/*.e2e-spec.ts',
    // Estimates: './src/**/estimates/specs/*.e2e-spec.ts',
    // Common: './src/**/common/specs/*.e2e-spec.ts',

    // Rich
    // allTestsSuite: [
    //   './specs/*.e2e-spec.ts',      
    //   './src/**/drawings/specs/*.e2e-spec.ts',
    //   './src/**/pricedItems/specs/**/*.e2e-spec.ts',
    //   './src/**/estimates/specs/*.e2e-spec.ts',
    //   './src/**/common/specs/*.e2e-spec.ts',
    // ],

    // testSuiteHCUI: [ /*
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
    //   './specs/closeout-labor-direct-labor-crew-rate-switch-cancel.e2e-spec.ts',
    //   './specs/add-system-edit-system-cancel.e2e-spec.ts',
    //   './specs/closeout-labor-direct-labor-crew-rate-edit-values.e2e-spec.ts',
    //   './specs/closeout-labor-direct-labor-calculations-line-totals.e2e-spec.ts',
    //   './specs/closeout-labor-direct-labor-calculations-crew-cost-per-hour.e2e-spec.ts',
    //   './specs/closeout-labor-direct-labor-calculations-hours-total.e2e-spec.ts',
    //   './specs/closeout-labor-direct-labor-calculations-labor-cost-total.e2e-spec.ts',
    //   './specs/closeout-labor-direct-labor-footer-navigation-labor.e2e-spec.ts',
    //   './specs/closeout-labor-indirect-labor.e2e-spec.ts',
    //   './specs/closeout-labor-breakdown-factoring.e2e-spec.ts',
    //   './specs/closeout-labor-indirect-labor-add-indirect-labor.e2e-spec.ts',
    //   './specs/closeout-labor-indirect-labor-delete-indirect-labor.e2e-spec.ts',
    //   './specs/closeout-labor-indirect-labor-edit-description.e2e-spec.ts',
    //   './specs/closeout-labor-indirect-labor-total-indirect-labor-hours.e2e-spec.ts',
    //   './specs/closeout-labor-breakdown-factoring-add-system-breakdown.e2e-spec.ts',
    //   './specs/closeout-labor-breakdown-factoring-add-drawing-breakdown.e2e-spec.ts',
    //   './specs/closeout-labor-breakdown-factoring-delete-system-breakdown.e2e-spec.ts', */
    //   //'./specs/closeout-labor-breakdown-factoring-delete-drawing-breakdown.e2e-spec.ts'
      
    // ],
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
    jasmine.getEnv().addReporter(new SpecReporter({ spec: { displayStacktrace: true } }));
    jasmine.getEnv().addReporter(new Jasmine2HtmlReporter({ savePath: process.env.E2E_REPORTS_PATH, displayStacktrace: true }));
    // jasmine.getEnv().addReporter(new HtmlReporter( {
    //   baseDirectory: './apps/hcui-e2e/reports',
    //   displayStacktrace: 'all'
      
    // }).getJasmine2Reporter());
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