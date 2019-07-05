// Protractor configuration file, see link for more information
// https://github.com/angular/protractor/blob/master/lib/config.ts

//const { SpecReporter } = require('jasmine-spec-reporter');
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
    './src/**/ungrouped-priced-items-tests/spec25**',
    './src/**/ungrouped-priced-items-tests/spec26**',
    './src/**/ungrouped-priced-items-tests/spec27**',
    './src/**/ungrouped-priced-items-tests/spec28**',
    './src/**/ungrouped-priced-items-tests/spec29**',
    // './src/**/spec25-deleting-takeoff-unrolling-test.e2e-spec.ts',
    // './src/**/spec26-deleting-multiple-takeoff-items-test.e2e-spec.ts',
    // './src/**/spec27-deleting-takeoff-item-edit-item-in-summary-then-delete-test.e2e-spec.ts',
    // './src/**/spec28-deleting-takeoff-item-retaining-edit-after-delete-test.e2e-spec.ts',
    // './src/**/spec29-deleting-takeoff-item-add-item-then-delete-test.e2e-spec.ts'
    //'./src/**/*.e2e-spec.ts',
    // './src/**/apply-discount-multiplier-on-grouped-data-calculation-tests.e2e-spec.ts',
    // './src/**/apply-discount-multiplier-button-UI-tests.e2e-spec.ts',
    // './src/**/apply-discount-multiplier-pop-up-UI-tests.e2e-spec.ts',
    // './src/**/apply-discount-multiplier-calculation-tests.e2e-spec.ts',
    //'./src/**/discount-multiplier-change-net-price-and-total-price-calculation-tests.e2e-spec.ts',
    //'./src/**/edited-cell-value-color-tests.e2e-spec.ts',
    //'./src/**/labor-total-tests.e2e-spec.ts',
    //'./src/**/list-price-0-tests.e2e-spec.ts',
    //'./src/**/material-total-and-apply-discount-multiplier-test.e2e-spec.ts',   ****  FAILING TESTS ****
    //'./src/**/material-total-tests.e2e-spec.ts',                                //****  FAILING TESTS ****
    // './src/**/net-price-change-discount-multiplier-and-total-price-calculation-tests.e2e-spec.ts'
    //'./src/**/priced-items-discount-multiplier-column-tests.e2e-spec.ts',
    //'./src/**/priced-items-export-tests.e2e-spec.ts',
    // './src/**/priced-items-grid-tests.e2e-spec.ts',
    // './src/**/priced-items-grouped-items-export-tests.e2e-spec.ts',
    //'./src/**/priced-items-grouping-by-columns-tests.e2e-spec.ts',
    //'./src/**/priced-items-labor-column-tests.e2e-spec.ts',
    //'./src/**/priced-items-multi-level-grouping-by-columns-tests.e2e-spec.ts',
    // './src/**/priced-items-net-price-column-tests.e2e-spec.ts',
    // './src/**/priced-items-page-footer-tests.e2e-spec.ts',
    // './src/**/priced-items-search-tests.e2e-spec.ts',
    // './src/**/priced-items-ungrouping-tests.e2e-spec.ts',

    //  './src/**/quoted-items-grid-ui-tests.e2e-spec.ts',

    // './src/**/blank-drawing-name-tests.e2e-spec.ts'
    //'./src/**/tile-thumbnail-tests.e2e-spec.ts'
    //'./src/**/reorder-multi-page-drawings-tests.e2e-spec.ts'
    //'./src/**/reorder-drawings-tests.e2e-spec.ts',
    //'./src/**/busy-indicator-tests.e2e-spec.ts',
    //'./src/**/filtering-estimates-tests.e2e-spec.ts'
    //'./src/**/redirect-to-takeoff-estimates-navigation-drawing-conversion-in-progress.e2e-spec.ts',
    //'./src/**/redirect-to-takeoff-opening-estimates-basic-tests.e2e-spec.ts',
    //'./src/**/redirect-to-takeoff-refreshing-drawing-page-drawing-conversion-in-progress-test.e2e-spec.ts',
    //'./src/**/upload-multi-page-file-tests.e2e-spec.ts',
    //'./src/**/redirect-to-takeoff-refreshing-drawing-page-with-uploaded-drawing-test.e2e-spec.ts',
    //'./src/**/refreshing-drawing-page-test.e2e-spec.ts',
    //'./src/**/refreshing-drawing-page-when-drawing-conversion-in-progress-test.e2e-spec.ts'
    //'./src/**/secondary-navigation.e2e-spec.ts'
    //'./src/**/drawing-conversion-test-refreshing-the-page.e2e-spec.ts',
    //'./src/**/drawing-conversion-test-navigating-between-the-estimates.e2e-spec.ts',
    //'./src/**/drawing-conversion-test-refreshing-the-page.e2e-spec.ts'
    //'./src/**/upload-multiple-files-tests.e2e-spec.ts',
    //'./src/**/next-select-systems.e2e-spec.ts',
    //'./src/**/blank-drawing-name-tests.e2e-spec.ts',
    //'./src/**/preview-image-tests.e2e-spec.ts',
    //'./src/**/navigation-header-estimate-name.e2e-spec.ts',
    //'./src/**/delete-drawings-tests.e2e-spec.ts',
    //'./src/**/delete-multiple-drawings-tests.e2e-spec.ts',
    //'./src/**/upload-multi-page-file-tests.e2e-spec.ts',
    //'./src/**/upload-single-file-tests.e2e-spec.ts',
    //'./src/**/edit-drawing-tests.e2e-spec.ts',
    //'./src/**/preview-multi-page-file-tests.e2e-spec.ts',
    
    //'./src/**/blank-drawing-name-tests.e2e-spec.ts'

    // rich

    //'./specs/apply-discount-multiplier-button-UI-tests.e2e-spec.ts'
    //'./specs/apply-discount-multiplier-calculation-tests.e2e-spec.ts'
    //'./specs/apply-discount-multiplier-on-grouped-data-calculation-tests.e2e-spec.ts'
    //'./specs/apply-discount-multiplier-pop-up-UI-tests.e2e-spec.ts'
    
    //'./specs/blank-drawing-name-tests.e2e-spec.ts' // 5/1 - 1 fail is expected
    
    //'./specs/busy-indicator-tests.e2e-spec.ts'
    //'./specs/delete-drawings-tests.e2e-spec.ts'
    //'./specs/delete-multiple-drawings-tests.e2e-spec.ts'
    //'./specs/discount-multiplier-change-net-price-and-total-price-calculation-tests.e2e-spec.ts'
    //'./specs/discount-multiplier-column-tests.e2e-spec.ts'
    //'./specs/drawing-conversion-editing-drawing-test.e2e-spec.ts'
    //'./specs/drawing-conversion-test-navigating-between-the-estimates.e2e-spec.ts'
    //'./specs/edit-drawing-tests.e2e-spec.ts'
    //'./specs/edited-cell-value-color-tests.e2e-spec.ts'
    //'./specs/export-tests.e2e-spec.ts'
    //'./specs/filtering-estimates-tests.e2e-spec.ts'
    //'./specs/grid-tests.e2e-spec.ts'
    //'./specs/group-by-drawing.e2e-spec.ts'
    //'./specs/grouped-items-export-tests.e2e-spec1.ts'
    //'./specs/grouping-by-columns-tests.e2e-spec.ts'
    //'./specs/labor-column-tests.e2e-spec.ts'
    //'./specs/labor-total-tests.e2e-spec.ts'
    //'./specs/list-price-0-tests.e2e-spec.ts'
    //'./specs/material-total-and-discount-multiplier-change-tests.e2e-spec.ts'
    //'./specs/material-total-and-net-price-change-tests.e2e-spec.ts'
    //'./specs/multi-level-grouping-by-columns-tests.e2e-spec1.ts'
    //'./specs/navigation-header-estimate-name.e2e-spec.ts'
    //'./specs/net-price-change-discount-multiplier-and-total-price-calculation-tests.e2e-spec.ts'
    //'./specs/net-price-column-tests.e2e-spec.ts'
    //'./specs/next-select-systems.e2e-spec.ts'
    //'./specs/page-footer-tests.e2e-spec.ts'
    //'./specs/preview-image-tests.e2e-spec.ts'
    //'./specs/quoted-items-grid-ui-tests.e2e-spec.ts'
    //'./specs/redirect-to-takeoff-estimates-navigation-drawing-conversion-in-progress.e2e-spec.ts'
    //'./specs/redirect-to-takeoff-opening-estimates-basic-tests.e2e-spec.ts'
    
    //'./specs/redirect-to-takeoff-refreshing-drawing-page-drawing-conversion-in-progress-test.e2e-spec.ts'
    //'./specs/redirect-to-takeoff-refreshing-drawing-page-with-uploaded-drawing-test.e2e-spec.ts'
    //'./specs/reorder-drawings-tests.e2e-spec.ts'
    //'./specs/reorder-multi-page-drawings-tests.e2e-spec.ts'
    //'./specs/roll-up-same-items-tests.e2e-spec.ts'
    //'./specs/search-drawings.e2e-spec.ts'
    //'./specs/search-tests.e2e-spec.ts'
    //'./specs/secondary-navigation-on-estimates-page-tests.e2e-spec.ts'
    //'./specs/test.spec.ts'
    //'./specs/tile-thumbnail-tests.e2e-spec.ts'
    //'./specs/ungrouping-tests.e2e-spec.ts'
    //'./specs/upload-multi-page-file-tests.e2e-spec.ts'
    //'./specs/upload-multiple-files-tests.e2e-spec.ts'
    //'./specs/upload-single-file-tests.e2e-spec.ts'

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

    
  ],

  suites: {
    //Drawings :  './src/**/drawings/specs/*.e2e-spec.ts',
    //PricedItems: './src/**/pricedItems/specs/**/*.e2e-spec.ts',
    //QuotedItems : './src/**/quotedItems/specs/*.e2e-spec.ts',
    //Estimates : './src/**/estimates/specs/*.e2e-spec.ts',
    //Common : './src/**/common/specs/*.e2e-spec.ts',
    //Test : './src/**/pricedItems/specs/test.e2e-spec.ts',

    // Rich
    //allTestsSuite: './specs/*.e2e-spec.ts',
    testSuiteHCUI: [/*
      './specs/logon.e2e-spec.ts',
      './specs/create-estimate.e2e-spec.ts',
      './specs/edit-estimate.e2e-spec.ts',
      './specs/delete-estimate.e2e-spec.ts',
      './specs/delete-all-auotmation-estimates.e2e-spec.ts',
      './specs/upload-single-drawing.e2e-spec.ts',
      './specs/verify-company-name.e2e-spec.ts',
      './specs/verify-user-name.e2e-spec.ts',
      './specs/add-system.e2e-spec.ts',
      './specs/add-system-color-picker.e2e-spec.ts',
      './specs/add-system-rename.e2e-spec.ts',
      './specs/add-system-delete-picklist.e2e-spec.ts',
      './specs/add-system-cancel.e2e-spec.ts',
      './specs/add-system-change-picklist.e2e-spec.ts',
      './specs/add-system-add-picklist.e2e-spec.ts',
      './specs/add-system-create-system-save.e2e-spec.ts',
      './specs/add-system-create-system-cancel.e2e-spec.ts',
      './specs/add-system-create-system-missing-info.e2e-spec.ts',
      './specs/add-system-next-begin-takeoff.e2e-spec.ts',
      './specs/add-system-delete-picklist-cancel.e2e-spec.ts',
      './specs/add-system-remove-system.e2e-spec.ts',
      './specs/add-system-cancel-remove-system.e2e-spec.ts',
      './specs/closeout-labor.e2e-spec.ts',
      './specs/closeout-labor-direct-labor.e2e-spec.ts',
      './specs/closeout-labor-direct-labor-blended-rate-switch-use.e2e-spec.ts',
      './specs/closeout-labor-direct-labor-crew-rate-default-option.e2e-spec.ts',
      './specs/closeout-labor-direct-labor-crew-rate-switch-use.e2e-spec.ts',
      './specs/closeout-labor-direct-labor-crew-rate-switch-cancel.e2e-spec.ts',*/
      //'./specs/add-system-edit-system-cancel.e2e-spec.ts'

    ],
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
      customerId: process.env.E2E_SEED_USER_CUSTOMER_ID
    }
  },
};