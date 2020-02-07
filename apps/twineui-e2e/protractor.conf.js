"use strict";
Object.defineProperty(exports, "__esModule", { value: true });

let SpecReporter = require('jasmine-spec-reporter').SpecReporter;
let Jasmine2HtmlReporter = require('protractor-jasmine2-html-reporter');
let HtmlReporter = require('protractor-beautiful-reporter');
let path = require('path');
exports.config = {
    seleniumAddress: 'http://localhost:4444/wd/hub',
    edgeDriver: "C:/Users/Prajan/Desktop/Edge/mepworkspace/node_modules/protractor/node_modules/webdriver-manager/selenium/MicrosoftWebDriver.exe",
    getPageTimeout: 90000,
    directConnect: true,
    params: {
        username: 'twine@bharath.mxdev.pro',
        password: 'Welcome@123',
        // baseUrl:  'http://localhost:4200/'
        baseUrl: 'https://dev-twine.trimbleplatform.ninja/'
        // baseUrl: 'https://staging.stimating.com/twine/'
    },
    multiCapabilities: [
        {
            'browserName': 'chrome',
            // 'shardTestFiles': true,
            // 'maxInstances': 2,
        },
        // { 'browserName' : 'MicrosoftEdge'},
        // { 'browserName': 'firefox' }
    ],
    framework: 'jasmine',
    specs: [
        // './src/**/specs/spec1-wbs-creation-wizard-esc-button-test.e2e-spec.ts',
        // './src/**/specs/spec2-wbs-name-default-test.e2e-spec.ts',
        // './src/**/specs/spec3-blank-wbs-name-test.e2e-spec.ts',
        //'./src/**/specs/spec3-blank-wbs-name-test.e2e-spec.ts',
        // './src/**/specs/spec4-wbs-name-min&max-length-test.e2e-spec.ts',
        // './src/**/specs/spec5-wbs-name-allowed-characters-validations-test.e2e-spec.ts',
        // './src/**/specs/spec6-duplicate-WBS-name-validations-test.e2e-spec.ts',
        // './src/**/specs/spec7-plus-spinner-control-validations-test.e2e-spec.ts',
        // './src/**/specs/spec8-minus-spinner-control-validations-test.e2e-spec.ts',
        // './src/**/specs/spec9-spinner-control-text-input-area-validations-test.e2e-spec.ts',
        // './src/**/specs/spec10-default-wbs-level-names-validations-test.e2e-spec.ts',
        // './src/**/specs/spec11-wbs-level-name-min&max-length-test.e2e-spec.ts',
        // './src/**/specs/spec12-wbs-level-name-allowed-characters-validations-test.e2e-spec.ts',
        // './src/**/specs/spec13-wbs-level-name-duplicate-check-test.e2e-spec.ts',
        // './src/**/specs/spec14-wbs-level-name-duplicate-check-numeric-input-test.e2e-spec.ts',
        // './src/**/specs/spec15-create-button-validations-test.e2e-spec.ts'
        // './src/**/specs/spec1-cl-wizard-esc-button-validations-test.e2e-spec.ts',
        // './src/**/specs/spec2-cost-library-name-default-test.e2e-spec.ts',
        // './src/**/specs/spec3-blank-cost-library-name-test.e2e-spec.ts',
        // './src/**/specs/spec4-cl-wizard-max-length-test.e2e-spec.ts',
        // './src/**/specs/spec5-cl-wizard-min-length-test.e2e-spec.ts',
        // './src/**/specs/spec6-cl-wizard-allowed-characters-validations-test.e2e-spec.ts',
        // './src/**/specs/spec7-duplicate-cost-library-name-validations-test.e2e-spec.ts',
        // './src/**/specs/spec8-default-WBS-chips-validations-test.e2e-spec.ts',
        // './src/**/specs/spec9-WBS-chips-validations-test.e2e-spec.ts',
        // './src/**/specs/spec10-cl-multi-dimensional-toggle-validations-test.e2e.spec.ts',
        // './src/**/specs/spec11-blank-cost-center-bounding-box-test.e2e-spec.ts',
        // './src/**/specs/spec12-adding-cost-center-validations-test.e2e-spec.ts',
        // './src/**/specs/spec13-duplicate-cost-center-validations-test.e2e-spec.ts',
        // './src/**/specs/spec14-cl-wizard-max-length-cost-center-test.e2e-spec.ts',
        // './src/**/specs/spec15-cl-wizard-cost-center-allowed-characters-specialcharacters-validations-test.e2e-spec.ts',
        // './src/**/specs/spec16-cl-wizard-remove-cost-center-validations-test.e2e-spec.ts',
        // './src/**/specs/spec17-cl-wizard-editing-cost-center-chips-duplication-validations-test.e2e-spec.ts',
        // './src/**/specs/spec18-cl-wizard-cost-center-editing-characters-specialcharacters-validations-test.e2e-spec.ts',
        // './src/**/specs/spec19-cl-wizard-max-length-editing-cost-center-test.e2e-spec.ts',
        // './src/**/specs/spec20-cl-cl-wizard-create-button-validations-test.e2e-spec.ts',
        // './src/**/specs/spec1-cost-library-cards-all-delete-validations-test.e2e-spec.ts',
        // './src/**/specs/spec2-cost-library-cards-add-button-validations-test.e2e-spec.ts',
        // "./src/**/specs/spec3-new-cost-library-cards-display-validations-test.e2e-spec.ts",
        // "./src/**/specs/spec4-newly-cost-library-card-validations-test.e2e-spec.ts",
        // "./src/**/specs/spec5-cost-library-tile-enable-disable-validations-test.e2e-spec.ts",
        // "./src/**/specs/spec6-cl-delete-cofirmation-modal-test.e2e-spec.ts",
        "./src/**/specs/spec7-cl-delete-cofirmation-modal-ok-cancel-buttons-test.e2e-spec.ts"
        './src/**/specs/spec1-system-level-table-default-validations-test.e2e-spec.ts',
        './src/**/specs/spec2-new-table-button-test.e2e-spec.ts',
        './src/**/specs/spec3-system-level-table-expand-collapse-test.e2e-spec.ts',
        './src/**/specs/spec4-cost-type-table-navigation-from-system-tables-test.e2e-spec.ts',
        './src/**/specs/spec5-wbs-page-navigation-from-system-tables-test.e2e-spec.ts',
        './src/**/specs/spec6-units-table-navigation-from-system-tables-test.e2e-spec.ts',
        './src/**/specs/spec7-sample-wbs-fundamental-checks-test.e2e-spec.ts',
        './src/**/specs/spec8-verify-wbs-more-menu-content-test.e2e-spec.ts',
        './src/**/specs/spec9-unused-wbs-online-offline-test.e2e-spec.ts',
        './src/**/specs/spec10-wbs-in-use-online-offline-test.e2e-spec.ts',
        './src/**/specs/spec11-cannot-take-wbs-offline-prompt-test.e2e-spec.ts',
        './src/**/specs/spec12-wbs-delete-cofirmation-modal-test.e2e-spec.ts',
        './src/**/specs/spec13-wbs-delete-cofirmation-modal-ok-cancel-buttons-test.e2e-spec.ts',
        './src/**/specs/spec14-cant-delete-wbs-which-is-in-use-test.e2e-spec.ts',
        './src/**/spec15-delete-wbs-table-which-is-in-use-test.e2e-spec.ts',
        './src/**/spec16-cant-delete-wbs-prompt-test.e2e-spec.ts'
        // './src/**/specs/spec14-wbs-level-name-duplicate-check-numeric-input-test.e2e-spec.ts',
        // './src/**/specs/spec1-cl-wizard-esc-button-validations-test.e2e-spec.ts',
        // './src/**/specs/spec2-cost-library-name-default-test.e2e-spec.ts',
        // './src/**/specs/spec3-blank-cost-library-name-test.e2e-spec.ts',
        // './src/**/specs/spec4-cl-wizard-max-length-test.e2e-spec.ts',
        // './src/**/specs/spec5-cl-wizard-min-length-test.e2e-spec.ts',
        // './src/**/specs/spec6-cl-wizard-allowed-characters-validations-test.e2e-spec.ts',
        // './src/**/specs/spec7-duplicate-cost-library-name-validations-test.e2e-spec.ts',
        // './src/**/specs/spec8-default-WBS-chips-validations-test.e2e-spec.ts',
        // './src/**/specs/spec9-WBS-chips-validations-test.e2e-spec.ts',
        // './src/**/specs/spec10-cl-multi-dimensional-toggle-validations-test.e2e.spec.ts',
        // './src/**/specs/spec11-blank-cost-center-bounding-box-test.e2e-spec.ts',
        // './src/**/specs/spec12-adding-cost-center-validations-test.e2e-spec.ts',
        // './src/**/specs/spec13-duplicate-cost-center-validations-test.e2e-spec.ts',
        // './src/**/specs/spec14-cl-wizard-max-length-cost-center-test.e2e-spec.ts',
        // './src/**/specs/spec15-cl-wizard-cost-center-allowed-characters-specialcharacters-validations-test.e2e-spec.ts',
        // './src/**/specs/spec16-cl-wizard-remove-cost-center-validations-test.e2e-spec.ts',
        // './src/**/specs/spec17-cl-wizard-editing-cost-center-chips-duplication-validations-test.e2e-spec.ts',
        // './src/**/specs/spec18-cl-wizard-cost-center-editing-characters-specialcharacters-validations-test.e2e-spec.ts',
        // './src/**/specs/spec19-cl-wizard-max-length-editing-cost-center-test.e2e-spec.ts',
        // './src/**/specs/spec20-cl-cl-wizard-create-button-validations-test.e2e-spec.ts',
        // './src/**/specs/spec14-wbs-level-name-duplicate-check-numeric-input-test.e2e-spec.ts'
        // './src/**/specs/spec1-verify-breadcrumb-functionality-test.e2e-spec.ts',
        // './src/**/specs/spec2-cursor-focus-on-clicking-addbutton-test.e2e-spec.ts',
        // './src/**/specs/spec3-blank-cost-category-name-test.e2e-spec.ts',
        // './src/**/specs/spec4-user-should-allow-to-enter-valid-cost-category-name-test.e2e-spec.ts',
        // './src/**/specs/spec5-min-length-for-cost-category-name-field-test.e2e-spec.ts',
        // './src/**/specs/spec6-max-length-for-cost-category-name-field-test.e2e-spec.ts',
        // './src/**/specs/spec7-cost-category-name-allowed-characters-validations-test.e2e-spec.ts',
        // './src/**/specs/spec8-duplicate-cost-category-name-validations-test.e2e-spec.ts',
        // './src/**/specs/spec9-cost-type-dropdown-open-close-validation-test.e2e-spec.ts',
        // './src/**/specs/spec10-cost-type-field-validations-test.e2e-spec.ts',
        // './src/**/specs/spec11-cost-category-row-should-save-on-defining-both-the-fields-test.e2e-spec.ts',
        // './src/**/specs/spec12-cost-category-date-modified-validations-test.e2e-spec.ts',
        // './src/**/specs/spec13-delete-validations-test.e2e-spec.ts',
        // './src/**/specs/spec14-duplicate-validations-test.e2e-spec.ts',
        // './src/**/specs/spec15-duplicated-cost-category-associated-to-Item-page-validations-test.e2e-spec.ts',
        './src/**/specs/spec16-delete-cost-category-associated-to-item-page-validations-test.e2e-spec.ts'
    ],

    suites: {
        // WBSCreationWizard: './src/wbsCreationWizard/specs/*.e2e-spec.ts'
        // CostLibraryCreation: './src/**/specs/*.e2e-spec.ts',
        // WBSTable: './src/**/specs/*.e2e-spec.ts',
    },

    jasmineNodeOpts: {
        defaultTimeoutInterval: 90000
    },
    onPrepare: () => {
        require('ts-node').register({
            project: require('path').join(__dirname, './tsconfig.e2e.json')
        });
        let today = new Date(), timeStamp = today.getMonth() + 1 + '-' + today.getDate() + '-' + today.getFullYear() + '-' + today.getHours() + 'h-' + today.getMinutes() + 'm';
        let globals = require('protractor');
        let browser = globals.browser;
        browser.ignoreSynchronization = true;
        // browser.get("http://localhost:4200/");
        browser.get("https://dev-twine.trimbleplatform.ninja/")
        // browser.get("https://staging.stimating.com/twine/");
        jasmine.getEnv().addReporter(new SpecReporter({
            displayFailuresSummary: true,
            displayFailuredSpec: true,
            displaySuiteNumber: true,
            displaySpecDuration: true
        }));
        jasmine.getEnv().addReporter(new Jasmine2HtmlReporter({
            savePath: './reports/',
            screenshotsFolder: 'images',
            cleanDestination: true,
            showSummary: true,
            showQuickLinks: true,
            showConfiguration: true,
            fileNameSuffix: timeStamp,
            takeScreenshots: true,
            takeScreenshotsOnlyOnFailures: false,
            consolidate: false
        }));
        jasmine.getEnv().addReporter(new HtmlReporter({
            preserveDirectory: false,
            baseDirectory: './testreport',
            screenshotsSubfolder: 'images',
            docTitle: 'Twine - Black Panther',
            docName: 'index.html',
            displayStacktrace: 'all'
        }).getJasmine2Reporter());
    }
};