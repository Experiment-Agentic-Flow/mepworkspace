"use strict";
Object.defineProperty(exports, "__esModule", { value: true });

let SpecReporter = require('jasmine-spec-reporter').SpecReporter;
let Jasmine2HtmlReporter = require('protractor-jasmine2-html-reporter');
let HtmlReporter = require('protractor-beautiful-reporter');
let path = require('path');
exports.config = {
    seleniumAddress: 'http://localhost:4444/wd/hub',
    edgeDriver: "C:/Users/Prajan/Desktop/Edge/mepworkspace/node_modules/protractor/node_modules/webdriver-manager/selenium/MicrosoftWebDriver.exe",
    getPageTimeout: 230000000,
    directConnect: true,
    params: {
        username: '',
        password: '',
        // baseUrl:  'http://localhost:4200/',
        // baseUrl: 'https://dev-twine.trimbleplatform.ninja/',
        baseUrl: 'https://stg-twine.trimbleplatform.ninja/',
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

    suites: {
        regression: [
            
                // /***************************** WBS Creation Wizard *****************************/
                // './src/**/specs/spec1-wbs-creation-wizard-esc-button-test.e2e-spec.ts',
                // './src/**/specs/spec2-wbs-name-default-test.e2e-spec.ts',
                // './src/**/specs/spec6-duplicate-WBS-name-validations-test.e2e-spec.ts',
                // './src/**/specs/spec7-plus-spinner-control-validations-test.e2e-spec.ts',
                // './src/**/specs/spec8-minus-spinner-control-validations-test.e2e-spec.ts',
                // './src/**/specs/spec9-spinner-control-text-input-area-validations-test.e2e-spec.ts',
                // './src/**/specs/spec10-default-wbs-level-names-validations-test.e2e-spec.ts',
                // './src/**/specs/spec14-wbs-level-name-duplicate-check-test.e2e-spec.ts',
                // './src/**/specs/spec15-wbs-level-name-duplicate-check-numeric-input-test.e2e-spec.ts',
                // './src/**/specs/spec16-create-button-validations-test.e2e-spec.ts',

                // /***************************** Cost Library Creation Wizard *****************************/
                // './src/**/specs/spec1-cl-wizard-esc-button-validations-test.e2e-spec.ts',
                // './src/**/specs/spec2-cost-library-name-default-test.e2e-spec.ts',
                // './src/**/specs/spec7-duplicate-cost-library-name-validations-test.e2e-spec.ts',
                // './src/**/specs/spec8-default-WBS-chips-validations-test.e2e-spec.ts',
                // './src/**/specs/spec9-WBS-chips-validations-test.e2e-spec.ts',
                // './src/**/specs/spec10-cl-multi-dimensional-toggle-validations-test.e2e.spec.ts',
                // './src/**/specs/spec12-adding-cost-center-validations-test.e2e-spec.ts',
                // './src/**/specs/spec13-duplicate-cost-center-validations-test.e2e-spec.ts',
                // './src/**/specs/spec16-cl-wizard-remove-cost-center-validations-test.e2e-spec.ts',
                // './src/**/specs/spec17-cl-wizard-editing-cost-center-chips-duplication-validations-test.e2e-spec.ts',
                // './src/**/specs/spec20-cl-wizard-create-button-validations-test.e2e-spec.ts',

                // /***************************** Assemblies *****************************/
                // './src/**/specs/spec1-validate-items-assemblies-radio-buttons-test.e2e-spec.ts',

                // /***************************** Cost Library Cards *****************************/
                // "./src/**/specs/spec4-newly-created-cl-validations-test.e2e-spec.ts",
                // "./src/**/specs/spec5-cl-online-offline-validations-test.e2e-spec.ts",
                // "./src/**/specs/spec7-cl-delete-cofirmation-modal-ok-cancel-buttons-test.e2e-spec.ts",

                // /***************************** System Level Tables *****************************/
                // './src/**/specs/spec3-system-level-table-expand-collapse-test.e2e-spec.ts',
                // './src/**/specs/spec4-cost-type-table-navigation-from-system-tables-test.e2e-spec.ts',
                // './src/**/specs/spec5-wbs-page-navigation-from-system-tables-test.e2e-spec.ts',
                // './src/**/specs/spec6-units-table-navigation-from-system-tables-test.e2e-spec.ts',
                // './src/**/specs/spec8-verify-wbs-more-menu-content-test.e2e-spec.ts',
                // './src/**/specs/spec9-unused-wbs-online-offline-test.e2e-spec.ts',
                // './src/**/specs/spec10-wbs-in-use-online-offline-test.e2e-spec.ts',
                // './src/**/specs/spec13-wbs-delete-cofirmation-modal-ok-cancel-buttons-test.e2e-spec.ts',
                // './src/**/specs/spec14-cant-delete-wbs-which-is-in-use-test.e2e-spec.ts',
                // './src/**/specs/spec15-delete-wbs-table-which-is-in-use-test.e2e-spec.ts',

                // /***************************** Projects Creation Page *****************************/
                // './src/**/spec1-projects-wizard-esc-button-validations-test.e2e-spec.ts',
                // './src/**/spec2-project-name-default-validation-test.e2e-spec.ts',
                // './src/**/spec7-duplicate-project-name-validations-test.e2e-spec.ts',
                // './src/**/spec8-image-upload-validation-test.e2e-spec.ts',
                // './src/**/spec12-project-code-supported-unsupported-characters-validations-test.e2e-spec.ts',
                // './src/**/spec13-project-type-combobox-validations-test.e2e-spec.ts',
                // './src/**/spec15-location-fundamental-checks-test.e2e-spec.ts',
                // './src/**/spec16-architect-fundamental-checks-test.e2e-spec.ts',
                // './src/**/spec20-add-new-architect-test.e2e-spec.ts',
                // './src/**/spec21-project-duration-plus-minus-spinner-control-test.e2e-spec.ts',
                // './src/**/spec22-project-duration-spinner-control-text-input-area-test.e2e-spec.ts',
                // './src/**/spec23-client-name-fundamental-checks-test.e2e-spec.ts',
                // './src/**/spec27-add-new-client-name-test.e2e-spec.ts',
                // './src/**/spec28-client-address-fundamental-test.e2e-spec.ts',
                // './src/**/spec29-client-address-gets-filled-based-on-client-name-test.e2e-spec.ts',
                // './src/**/spec32-project-size-unsupported-characters-validations-test.e2e-spec.ts',

                // /***************************** Project Inventory Page *****************************/
                // './src/**/spec1-project-inventory-page-fundamental-check-test.e2e-spec.ts',
                // './src/**/spec2-folder-description-field-basic-validation-test.e2e-spec.ts',
                // './src/**/spec5-add-drop-down-list-validations-test.e2e-spec.ts',
                // './src/**/spec6-add-folder-dialog-box-fundamental-check-test.e2e-spec.ts',
                // './src/**/spec9-duplicate-folder-name-check-test.e2e-spec.ts',
                // './src/**/spec10-cancel-create-button-validation-test.e2e-spec.ts',
                // './src/**/spec11-newly-added-folder-fundamental-check-test.e2e-spec.ts',
                // './src/**/spec12-nested-folder-and-breadcrumb-test.e2e-spec.ts',
                // './src/**/spec13-estimate-folder-page-test.e2e-spec.ts',

                // /***************************** Project Inventory Settings panel *****************************/
                // './src/**/specs/inventorySettingsPanel/spec5-duplicate-project-name-settings-panel-validations-test.e2e-spec.ts',
                // './src/**/specs/inventorySettingsPanel/spec6-location-fundamental-checks-settings-panel-test.e2e-spec.ts',
                // './src/**/specs/inventorySettingsPanel/spec7-architect-fundamental-checks-settings-panel-test.e2e-spec.ts',
                // './src/**/specs/inventorySettingsPanel/spec11-add-new-architect-settings-panel-test.e2e-spec.ts',
                // './src/**/specs/inventorySettingsPanel/spec12-project-duration-plus-minus-spinner-control-settings-panel-test.e2e-spec.ts',
                // './src/**/specs/inventorySettingsPanel/spec13-project-duration-spinner-control-text-input-area-settings-panel-test.e2e-spec.ts',
                // './src/**/specs/inventorySettingsPanel/spec14-client-name-settings-panel-fundamental-checks-test.e2e-spec.ts',
                // './src/**/specs/inventorySettingsPanel/spec18-add-new-client-name-settings-panel-test.e2e-spec.ts',
                // './src/**/specs/inventorySettingsPanel/spec19-client-address-settings-panel-fundamental-checks-test.e2e-spec.ts',
                // './src/**/specs/inventorySettingsPanel/spec22-project-size-unsupported-characters-validations-settings-panel-test.e2e-spec.ts',
                // './src/**/specs/inventorySettingsPanel/spec23-miscellaneous-settings-panel-test.e2e-spec.ts',

                /***************************** Estimate Landing Page *****************************/
                // './src/**/spec1-sort-estimates-list-test.e2e-spec.ts',
                // './src/**/spec5-newly-created-estimate-validations-test.e2e-spec.ts',
                // './src/**/spec7-estimate-delete-cofirmation-modal-ok-cancel-buttons-test.e2e-spec.ts',
                // './src/**/spec8-estimate-delete-undo-validations-test.e2e-spec.ts',

                // /***************************** CL Item Row *****************************/
                // './src/**/specs/itemRow/spec3-add-new-item-test.e2e-spec.ts',
                // './src/**/specs/itemRow/spec4-item-expand-collapse-validations-test.e2e-spec.ts',
                // './src/**/specs/itemRow/spec7-duplicate-item-code-validations-test.e2e-spec.ts',
                // './src/**/specs/itemRow/spec9-item-description-allowed-characters-validations-test.e2e-spec.ts',
                // './src/**/specs/itemRow/spec10-item-units-combobox-validations-test.e2e-spec.ts',
                // './src/**/specs/itemRow/spec11-item-cost-category-combobox-validations-test.e2e-spec.ts',
                // './src/**/specs/itemRow/spec13-item-delete-validations-test.e2e-spec.ts',
                // './src/**/specs/itemRow/spec14-item-undo-validations-test.e2e-spec.ts',
                // './src/**/specs/itemRow/spec15-item-duplicate-validations-test.e2e-spec.ts',

                // /***************************** Items Page - WBS Container & WBS Tab *****************************/
                // './src/**/specs/wbsTab/spec1-items-page-wbs-container-and-wbs-tab-default-setup-test.e2e-spec.ts',
                // './src/**/specs/wbsTab/spec3-items-page-add-wbs-button-test.e2e-spec.ts',
                // './src/**/specs/wbsTab/spec4-items-page-add-wbs-text-input-test.e2e-spec.ts',
                // './src/**/specs/wbsTab/spec5-items-page-selecting-a-wbs-suggestion-from-add-wbs-suggestions-list-test.e2e-spec.ts',
                // './src/**/specs/wbsTab/spec7-items-page-wbs-type-dropdown-list-test.e2e-spec.ts',
                // './src/**/specs/wbsTab/spec8-items-page-attribute-cl-item-to-wbs-test.e2e-spec.ts',
                // './src/**/specs/wbsTab/spec9-items-page-wbs-filter-test.e2e-spec.ts',

                // /***************************** CL Settings Panel *****************************/
                // './src/**/specs/settingsPanel/spec5-duplicate-cl-name-settings-panel-validations-test.e2e-spec.ts',
                // './src/**/specs/settingsPanel/spec6-edit-cl-name-settings-panel-validations-test.e2e-spec.ts',
                // './src/**/specs/settingsPanel/spec7-settings-panel-toggle-validations-test.e2e-spec.ts',
                // './src/**/specs/settingsPanel/spec9-cost-center-modal-ok-buttons-test.e2e-spec.ts',
                // './src/**/specs/settingsPanel/spec11-cost-center-remove-modal-remove-button-validation-test.e2e-spec.ts',
                // './src/**/specs/settingsPanel/spec13-wbs-remove-modal-remove-button-validation-test.e2e-spec.ts',
                // './src/**/specs/settingsPanel/spec14-unable-to-disable-multi-dimensional-pricing-modal-test.e2e-spec.ts',
                // './src/**/specs/settingsPanel/spec15-settings-panel-editing-cost-center-chips-duplication-validations-test.e2e-spec.ts',

                // /***************************** CL Cost Tab / Cost center chips *****************************/
                // './src/**/specs/costTypeTab/spec1-cost-center-container-default-state-validation-test.e2e-spec.ts',
                // './src/**/specs/costTypeTab/spec2-add-cost-center-button-validation-test.e2e-spec.ts',
                // './src/**/specs/costTypeTab/spec3-add-new-cost-center-from-cost-center-container-test.e2e-spec.ts',
                // './src/**/specs/costTypeTab/spec4-cost-center-filter-validation-test.e2e-spec.ts',
                // './src/**/specs/costTypeTab/spec7-duplicate-cost-center-test.e2e-spec.ts',
                // './src/**/specs/costTypeTab/spec10-labor-cost-text-input-fields-test.e2e-spec.ts',
                // './src/**/specs/costTypeTab/spec11-equipment-cost-text-input-fields-test.e2e-spec.ts',
                // './src/**/specs/costTypeTab/spec12-material-cost-text-input-fields-test.e2e-spec.ts',
                // './src/**/specs/costTypeTab/spec13-subcontractor-cost-text-input-fields-test.e2e-spec.ts',
                // './src/**/specs/costTypeTab/spec14-others-cost-text-input-fields-test.e2e-spec.ts',
                // './src/**/specs/costTypeTab/spec15-grand-unit-cost-calculation-without-cost-centers-test.e2e-spec.ts',
                // './src/**/specs/costTypeTab/spec16-grand-unit-cost-calculation-at-cost-center-level-test.e2e-spec.ts',
                // './src/**/specs/costTypeTab/spec17-removing-cost-center-which-is-turned-on-and-its-impact-test.e2e-spec.ts',
                // './src/**/specs/costTypeTab/spec18-removing-cost-center-which-is-turned-off-and-its-impact-test.e2e-spec.ts',

                // /***************************** Add Item To Estimate Dialog *****************************/
                // './src/**/specs/addEstimateItemDialog/spec2-cl-and-wbs-selection-and-its-impact-in-the-left-pane-test.e2e-spec.ts',
                // './src/**/specs/addEstimateItemDialog/spec8-validate-middle-pane-test.e2e-spec.ts',
                // './src/**/specs/addEstimateItemDialog/spec10-select-CL-item-add-estimate-item-dialog-test.e2e-spec.ts',
                // './src/**/specs/addEstimateItemDialog/spec11-cl-items-contiguous-selection-deselection-add-item-dialog-test.e2e-spec.ts',
                // './src/**/specs/addEstimateItemDialog/spec12-cl-items-non-contiguous-selection-deselection-add-item-dialog-test.e2e-spec.ts',
                // './src/**/specs/addEstimateItemDialog/spec13-edit-description-add-estimate-item-dialog-test.e2e.spec.ts',
                // './src/**/specs/addEstimateItemDialog/spec18-remove-takeoff-item-add-estimate-item-dialog-test.e2e-spec.ts',
                // './src/**/specs/addEstimateItemDialog/spec19-cl-and-wbs-persistance-check-add-estimate-item-dialog-test.e2e-spec.ts',
                // './src/**/specs/addEstimateItemDialog/spec21-cancel-button-validation-test.e2e-spec.ts',
                // './src/**/specs/addEstimateItemDialog/spec22-add-button-add-estimate-item-dialog-test.e2e-spec.ts',
                // './src/**/specs/addEstimateItemDialog/spec24-add-attribute-button-validation-test.e2e-spec.ts',
                // './src/**/specs/addEstimateItemDialog/spec25-other-estimate-wbses-to-not-display-in-the-add-attribute-section-test.e2e-spec.ts',
                // './src/**/specs/addEstimateItemDialog/spec26-selecting-an-attribute-from-add-attribute-listbox-test.e2e-spec.ts',
                // './src/**/specs/addEstimateItemDialog/spec27-search-text-input-add-attribute-wbs-type-drop-down-test.e2e-spec.ts',
                // './src/**/specs/addEstimateItemDialog/spec28-add-wbs-attribute-for-the-selected-item-test.e2e.spec.ts',
                // './src/**/specs/addEstimateItemDialog/spec30-duplicate-takeoff-item-test.e2e.spec.ts',
                // './src/**/specs/addEstimateItemDialog/spec31-remove-wbs-attribution-test.e2e.spec.ts',
                // './src/**/specs/addEstimateItemDialog/spec32-add-attribute-trash-icon-test.e2e.spec.ts',
                // './src/**/specs/addEstimateItemDialog/spec33-remove-wbs-attribution-made-at-the-cost-library-level-test.e2e.spec.ts',
                // './src/**/specs/addEstimateItemDialog/spec35-duplicate-takeoff-item-modal-plus-spinner-validations-test.e2e-spec.ts',
                // './src/**/specs/addEstimateItemDialog/spec36-duplicate-takeoff-item-modal-minus-spinner-validations-test.e2e-spec.ts',
                // './src/**/specs/addEstimateItemDialog/spec37-duplicate-takeoff-item-modal-spinner-control-text-input-validations-test.e2e-spec.ts',
                // './src/**/specs/addEstimateItemDialog/spec38-duplicate-takeoff-item-cancel-create-buttons-test.e2e-spec.ts',
                // './src/**/specs/addEstimateItemDialog/spec39-search-text-input-fundamental-checks-test.e2e-spec.ts',
                // './src/**/specs/addEstimateItemDialog/spec40-search-text-input-miscellaneous-test.e2e-spec.ts',
                // './src/**/specs/addEstimateItemDialog/spec41-selecting-the-suggested-item-test.e2e-spec.ts',
                // './src/**/specs/addEstimateItemDialog/spec42-suggested-items-and-headings-miscellaneous-test.e2e-spec.ts',

                /***************************** Est Grid *****************************/


                // /***************************** Insert Column *****************************/
                // './src/**/specs/insertColumn/spec1-accessing-insert-column-options-test.e2e-spec.ts',
                // './src/**/specs/insertColumn/spec2-default-state-of-insert-column-modal-test.e2e-spec.ts',
                // './src/**/specs/insertColumn/spec3-verify-the-content-of-insert-column-pop-up-test.e2e-spec.ts',
                // './src/**/specs/insertColumn/spec4-search-text-input-insert-column-modal-test.e2e-spec.ts',
                // './src/**/specs/insertColumn/spec5-inserting-column-test.e2e-spec.ts',
                // './src/**/specs/insertColumn/spec6-miscellaneous-insert-column-modal-test.e2e-spec.ts',

                // /***************************** Manage Group/sort *****************************/
                // './src/**/specs/rightPanel/manageGroupSort/spec1-twine-view-default-sort-order-test.e2e-spec.ts',
                // './src/**/specs/rightPanel/manageGroupSort/spec2-add-group-sort-button-test.e2e-spec.ts',
                // './src/**/specs/rightPanel/manageGroupSort/spec3-newly-added-sort-row-fundamental-checks-test.e2e-spec.ts',
                // './src/**/specs/rightPanel/manageGroupSort/spec5-verify-the-content-of-sort-group-by-field-dropdownlist-test.e2e-spec.ts',
                // './src/**/specs/rightPanel/manageGroupSort/spec6-search-text-input-sort-group-dropdown-test.e2e-spec.ts',
                // './src/**/specs/rightPanel/manageGroupSort/spec7-selecting-field-to-sort-on-test.e2e-spec.ts',
                // './src/**/specs/rightPanel/manageGroupSort/spec8-validate-sort-order-remove-rearrange-sort-group-chips-test.e2e-spec.ts',
                // './src/**/specs/rightPanel/manageGroupSort/spec9-unassigned-group-test.e2e-spec.ts',
                // './src/**/specs/rightPanel/manageGroupSort/spec10-expand-collapse-group-header-rows-test.e2e-spec.ts',
                // './src/**/specs/rightPanel/manageGroupSort/spec11-expand-collapse-sort-row-test.e2e-spec.ts',

                // /***************************** Item Explorer *****************************/
                // './src/**/specs/itemExplorer/spec1-fundamental-check-test.e2e-spec.ts',

                // /***************************** Change View Name *****************************/
                //  './src/**/specs/manageCurrentView/changeCurrentViewName/spec1-change-view-name-modal-test.e2e-spec.ts',
                // './src/**/specs/manageCurrentView/changeCurrentViewName/spec4-duplicate check-test.e2e-spec.ts',

                // /***************************** Estimate WBS Creation *****************************/
                // './src/**/specs/rightPanel/estimateWBSCreation/spec1-create-new-button-validation-test.e2e-spec.ts',
                // './src/**/specs/rightPanel/estimateWBSCreation/spec2-estimate-wbs-creation-default-validation-test.e2e-spec.ts',
                // './src/**/specs/rightPanel/estimateWBSCreation/spec5-duplicate-estimate-wbs-name-check-test.e2e-spec.ts',
                // './src/**/specs/rightPanel/estimateWBSCreation/spec7-estimate-wbs-plus-spinner-control-validations-test.e2e-spec.ts',
                // './src/**/specs/rightPanel/estimateWBSCreation/spec8-estimate-wbs-minus-spinner-control-validations-test.e2e-spec.ts',
                // './src/**/specs/rightPanel/estimateWBSCreation/spec9-estimate-wbs-spinner-control-text-input-area-validations-test.e2e-spec.ts',
                // './src/**/specs/rightPanel/estimateWBSCreation/spec14-estimate-wbs-level-name-duplicate-check-test.e2e-spec.ts',
                // './src/**/specs/rightPanel/estimateWBSCreation/spec15-estimate-wbs-level-name-duplicate-check-numeric-input-test.e2e-spec.ts',
                // './src/**/specs/rightPanel/estimateWBSCreation/spec16-estimate-wbs-create-button-test.e2e-spec.ts',
                // './src/**/specs/rightPanel/estimateWBSCreation/spec17-estimate-wbs-cancel-button-test.e2e-spec.ts',

                // /***************************** Estimate WBS Panel *****************************/
                // './src/**/specs/rightPanel/estimateWBSes/spec1-newly-created-est-wbs-test.e2e-spec.ts',
                // './src/**/specs/rightPanel/estimateWBSes/spec4-confirm-delete-est-wbs-ok-cancel-button-test.e2e-spec.ts',

                // /***************************** Right Panel Estimate Info *****************************/
                // './src/**/specs/rightPanel/estInfo/spec1-estimate-name-default-test.e2e-spec.ts',
                // './src/**/specs/rightPanel/estInfo/spec5-duplicate-estimate-name-validations-test.e2e-spec.ts',
                // './src/**/specs/rightPanel/estInfo/spec6-units-dropdown-default-test.e2e-spec.ts',

                // /***************************** Confirm Save View Prompt *****************************/
                //  './src/**/specs/manageCurrentView/confirmSavePrompt/spec1-confirm-save-view-modal-test.e2e-spec.ts',
                // './src/**/specs/manageCurrentView/confirmSavePrompt/spec2-validate-save-button-system-defined-view-test.e2e-spec.ts',
                // './src/**/specs/manageCurrentView/confirmSavePrompt/spec3-validate-save-button-user-defined-view-test.e2e-spec.ts',
                // './src/**/specs/manageCurrentView/confirmSavePrompt/spec4-validate-confirm-save-prompt-upon-navigating-to-estimate-wbs-page-test.e2e-spec.ts',

                // /***************************** Delete Current View *****************************/
                // './src/**/specs/manageCurrentView/deleteCurrentView/spec2-delete-current-view-cofirmation-modal-ok-cancel-buttons-test.e2e-spec.ts',
                // './src/**/specs/manageCurrentView/deleteCurrentView/spec3-verify-delete-view-test.e2e-spec.ts',

                // /***************************** Save Current View As *****************************/
                // './src/**/specs/manageCurrentView/saveCurrentViewAs/spec2-view-name-duplicate-check-test.e2e-spec.ts',
                // './src/**/specs/manageCurrentView/saveCurrentViewAs/spec3-replace-existing-view-test.e2e-spec.ts',

                // /***************************** Duplicate Current View *****************************/
                // './src/**/specs/manageCurrentView/duplicateCurrentView/spec4-view-name-duplicate-check-test.e2e-spec.ts',
                // './src/**/specs/manageCurrentView/duplicateCurrentView/spec5-duplicate-view-name-check-miscellaneous.e2e-spec.ts',
                // './src/**/specs/manageCurrentView/duplicateCurrentView/spec6-duplicated-view-changes-should-not-get-reflected-in-orginal-view.e2e-spec.ts',

                // /***************************** Views *****************************/
                // './src/**/specs/views/spec2-verify-default-columns-loaded-for-a-twine-view-test.e2e-spec.ts',
                // './src/**/specs/views/spec3-verify-estimate-items-listed-in-twine-views-test.e2e-spec.ts',
                // './src/**/specs/views/spec4-validate-edited-tag-test.e2e-spec.ts',

                // /***************************** Estimate Creation Wizard *****************************/
                // './src/**/spec1-estimate-creation-wizard-esc-button-test.e2e-spec.ts',
                // './src/**/spec2-estimate-creation-wizard-fundamental-test.e2e-spec.ts',
                // './src/**/spec6-duplicate-estimate-name-validations-test.e2e-spec.ts',
                // "./src/**/spec9-estimate-project-size-supported-unsupported-characters-validations-test.e2e-spec.ts",
                // "./src/**/spec11-create-button-validations-test.e2e-spec.ts",

                // /***************************** Units Table *****************************/
                // './src/**/spec4-units-table-add-new-unit-test.e2e-spec.ts',
                // './src/**/spec7-units-table-duplicate-unit-test.e2e-spec.ts',
                // './src/**/spec8-units-table-aliases-field-fundamental-checks-test.e2e-spec.ts',
                // './src/**/spec11-units-table-aliases-duplicate-check-test.e2e-spec.ts',
                // './src/**/spec12-units-table-aliases-case-sensitive-test.e2e-spec.ts',
                // './src/**/spec14-units-table-description-allowed-characters-test.e2e-spec.ts',
                // './src/**/spec15-units-table-unit-type-and-system-combobox-test.e2e-spec.ts',
                // './src/**/spec16-units-table-default-conversion-unit-and-convert-to-combobox-test.e2e-spec.ts',
                // './src/**/spec17-units-table-convert-from-section-test.e2e-spec.ts',
                // './src/**/spec18-units-table-convert-to-section-test.e2e-spec.ts',
                // './src/**/spec19-units-table-edit-unit-which-is-in-use-in-another-uom-default-conversion-unit-test.e2e-spec.ts',
                // './src/**/spec20-units-table-edit-unit-which-is-in-use-in-another-uom-convert-to-test.e2e-spec.ts',
                // './src/**/spec21-units-table-delete-unit-which-is-in-use-in-another-uom-default-conversion-unit-test.e2e-spec.ts',
                // './src/**/spec22-units-table-delete-unit-which-is-in-use-in-another-uom-convert-to-unit-test.e2e-spec.ts',
                // './src/**/spec23-units-table-cannot-delete-unit-which-is-in-use-test.e2e-spec.ts',
                // './src/**/spec24-units-table-cannot-delete-unit-dialog-test.e2e-spec.ts',
                // './src/**/spec25-units-table-delete-unit-test.e2e-spec.ts',
                // './src/**/spec27-units-table-undo-delete-test.e2e-spec.ts',

                // /***************************** WBS Table *****************************/
                // './src/**/spec2-either-code-or-description-is-required-test.e2e-spec.ts',
                // './src/**/spec7-parent-level-duplicate-validations-test.e2e-spec.ts',
                // './src/**/spec8-child-level-duplicate-validations-test.e2e-spec.ts',
                // './src/**/spec10-wbs-delete-cofirmation-modal-delete-cancel-buttons-test.e2e-spec.ts',
                // './src/**/spec11-wbs-expand-collapse-validaitons-test.e2e-spec.ts',
                // './src/**/spec15-duplicate-WBS-name-settings-panel-validations-test.e2e-spec.ts',
                // './src/**/spec16-settings-panel-default-wbs-level-names-validations-test.e2e-spec.ts',
                // './src/**/spec19-settings-panel-wbs-level-name-duplicate-check-test.e2e-spec.ts',
                // './src/**/spec20-wbs-sort-test.e2e-spec.ts',
                // './src/**/spec21-cannot-delete-wbs-hierarchy-modal-test.e2e-spec.ts',
                // './src/**/spec22-cannot-delete-wbs-hierarchy1-test.e2e-spec.ts',
                // './src/**/spec23-cannot-delete-wbs-hierarchy2-test.e2e-spec.ts',
                // './src/**/spec24-cannot-delete-wbs-hierarchy3-test.e2e-spec.ts',

                // /***************************** Cost Type Table *****************************/
                // './src/**/spec3-validate-mandatory-fields-test.e2e-spec.ts',
                // './src/**/spec4-add-new-cost-category-test.e2e-spec.ts',
                // './src/**/spec8-duplicate-cost-category-name-test.e2e-spec.ts',
                // './src/**/spec9-validate-cost-type-dropdown-test.e2e-spec.ts',
                //  './src/**/spec11-delete-cost-category-test.e2e-spec.ts',
                //  './src/**/spec12-duplicate-cost-category-test.e2e-spec.ts',
                //  './src/**/spec13-cannot-change-cost-type-test.e2e-spec.ts',
                //  './src/**/spec14-can-delete-a-ct-which-is-in-use-by-one-or-more-cl-item-test.e2e-spec.ts',
                //  './src/**/spec15-deleting-a-cc-which-is-in-use-by-cl-item-and-its-impact-test.e2e-spec.ts',
                //  './src/**/spec16-can-change-cost-type-after-removing-its-association-with-a-cl-test.e2e-spec.ts',
                //  './src/**/spec17-edit-the-cc-name-which-is-in-use-by-a-cl-item-test.e2e-spec.ts',
                //  './src/**/spec18-cannot-change-cost-category-test.e2e-spec.ts',
        ],
    //  wbsCreationWizard: './src/wbsCreationWizard/specs/*.e2e-spec.ts',
        e2e: [

            /***************************** WBS Creation Wizard *****************************/
    
            // './src/**/specs/spec1-wbs-creation-wizard-esc-button-test.e2e-spec.ts',
            // './src/**/specs/spec2-wbs-name-default-test.e2e-spec.ts',
            // './src/**/specs/spec3-blank-wbs-name-test.e2e-spec.ts',
            // './src/**/specs/spec3-blank-wbs-name-test.e2e-spec.ts',
            // './src/**/specs/spec4-wbs-name-min&max-length-test.e2e-spec.ts',
            // './src/**/specs/spec5-wbs-name-allowed-characters-validations-test.e2e-spec.ts',
            // './src/**/specs/spec6-duplicate-WBS-name-validations-test.e2e-spec.ts',
            // './src/**/specs/spec7-plus-spinner-control-validations-test.e2e-spec.ts',
            // './src/**/specs/spec8-minus-spinner-control-validations-test.e2e-spec.ts',
            // './src/**/specs/spec9-spinner-control-text-input-area-validations-test.e2e-spec.ts',
            // './src/**/specs/spec10-default-wbs-level-names-validations-test.e2e-spec.ts',
            // './src/**/specs/spec11-wbs-level-name-text-field-fundamental-checks-test.e2e-spec.ts',
            // './src/**/specs/spec12-wbs-level-name-min&max-length-test.e2e-spec.ts',
            // './src/**/specs/spec13-wbs-level-name-allowed-characters-validations-test.e2e-spec.ts',
            // './src/**/specs/spec14-wbs-level-name-duplicate-check-test.e2e-spec.ts',
            // './src/**/specs/spec15-wbs-level-name-duplicate-check-numeric-input-test.e2e-spec.ts',
            // './src/**/specs/spec16-create-button-validations-test.e2e-spec.ts',
    
            /***************************** Cost Library Creation Wizard *****************************/
    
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
            // './src/**/specs/spec20-cl-wizard-create-button-validations-test.e2e-spec.ts',
    
            /***************************** Assemblies *****************************/
    
            // './src/**/specs/spec1-validate-items-assemblies-radio-buttons-test.e2e-spec.ts',
            // './src/**/specs/spec2-assemblies-page-default-validation-test.e2e-spec.ts',
            // './src/**/specs/spec3-create-assemblies-page-default-validation-test.e2e-spec.ts',
            // './src/**/specs/spec4-assembly-name-duplicate-check-test.e2e-spec.ts',
            // './src/**/specs/spec5-assembly-code-validations-test.e2e-spec.ts',
            // './src/**/specs/spec6-assembly-memo-validations-test.e2e-spec.ts',
            // './src/**/specs/spec7-assembly-image-upload-validation-test.e2e-spec.ts',
            // './src/**/specs/spec8-add-new-member-fundamental.check-test.e2e-spec.ts',
            // './src/**/specs/spec9-add-new-variable-button-fundamental-test.e2e-spec.ts',
            // './src/**/specs/spec11-assembly-variable-sort-check-test.e2e-spec.ts',
            // './src/**/specs/spec12-add-item-to-assembly-dialog-fundamental-check-test.e2e-spec.ts',
            // './src/**/specs/spec13-wbs-selection-and-its-impact-in-the-left-pane-test.e2e-spec.ts',
            // './src/**/specs/spec14-wbs-dropdown-deleted-wbs-test.e2e-spec.ts',
            // './src/**/specs/spec15-validate-left-pane-when-no-work-breakdowns-defined-under-selected-wbs-test.e2e-spec.ts',
            // './src/**/specs/spec16-validate-left-pane-when-no-wbs-available-for-selected-cl-e2e-spec.ts',
            // './src/**/specs/spec17-blank-left-pane-incomplete-wbs-test.e2e-spec.ts',
            // './src/**/specs/spec18-validate-right-pane-test.e2e-spec.ts',
            // './src/**/specs/spec19-wbs-node-expand-collapse-validaitons-test.e2e-spec.ts',
            // './src/**/specs/spec20-wbs-persistance-check-add-item-dialog-test.e2e-spec.ts'
            // './src/**/specs/spec21-cl-item-selection-right-pane-test.e2e-spec.ts',
            // './src/**/specs/spec22-cancel-button-validation-add-item-to-assembly-test.e2e-spec.ts'
            // './src/**/specs/spec23-add-item-to-assembly-dialog-add-button-functionality-test.e2e-spec.ts',
            // './src/**/specs/spec24-add-item-to-assembly-miscellaneous-test.e2e-spec.ts',
            // './src/**/specs/spec25-validate-formula-unit-field-test.e2e-spec.ts',
            // './src/**/specs/spec26-validate-member-formula-text-input-field-test.e2e-spec.ts',
            // './src/**/specs/spec27-edit-variable-name-test.e2e-spec.ts',
            // './src/**/specs/spec28-variable-name-is-mandatory-test.e2e-spec.ts',
            // './src/**/specs/spec29-variable-name-field-max-length-check-test.e2e-spec.ts',
            // './src/**/specs/spec30-duplicate-variable-name-check-test.e2e-spec.ts',
            // './src/**/specs/spec31-variable-name-allowed-characters-check-test.e2e-spec.ts',
            // './src/**/specs/spec32-variable-note-field-validations-test.e2e-spec.ts',
            // './src/**/specs/spec33-variable-fundamental-check-test.e2e-spec.ts',
            // './src/**/specs/spec34-initial-field-validations-test.e2e-spec.ts',
            // './src/**/specs/spec35-min-field-validations-test.e2e-spec.ts',
            // './src/**/specs/spec36-max-field-validations-test.e2e-spec.ts',
            // './src/**/specs/spec37-sort-assembly-members-card-test.e2e-spec.ts',
            // './src/**/specs/spec38-assembly-member-delete-cofirmation-modal-test.e2e-spec.ts',
            // './src/**/specs/spec39-edit-item-description-test.e2e-spec.ts',
            // './src/**/specs/spec40-item-description-field-max-length-check-test.e2e-spec.ts',
            // './src/**/specs/spec41-item-description-allowed-characters-check-test.e2e-spec.ts',
            // './src/**/specs/spec42-item-description-miscellaneous-test.e2e-spec.ts',
            // './src/**/specs/spec43-assembly-formula-definition-test.e2e-spec.ts',
            // './src/**/specs/spec44-delete-variable-which-is-not-in-use-test.e2e-spec.ts',
            // './src/**/specs/spec45-right-pane-miscellaneous-validations-test.e2e-spec.ts',
            // './src/**/specs/spec46-blank-right-pane-miscellaneous-test.e2e-spec.ts',
            // './src/**/specs/spec47-wbs-card-validations-test.e2e-spec.ts',
            // './src/**/specs/spec48-persistence-test.e2e-spec.ts',
            // './src/**/specs/spec49-member-formula-unit-fundamental-test-spec.ts',
            // './src/**/specs/spec50-member-formula-unit-test-spec.ts',
            // './src/**/specs/spec51-assembly-formula-unit-fundamental-test-spec.ts',
            // './src/**/specs/spec52-assembly-formula-unit-test-spec.ts',    
            /***************************** Cost Library Cards *****************************/
    
            // './src/**/specs/spec1-cost-library-cards-all-delete-validation-test.e2e-spec.ts',
            // './src/**/specs/spec2-cost-library-cards-add-cl-button-validations-test.e2e-spec.ts',
            // "./src/**/specs/spec3-verify-the-order-of-cl-cards-test.e2e-spec.ts",
            // "./src/**/specs/spec4-newly-created-cl-validations-test.e2e-spec.ts",
            // "./src/**/specs/spec5-cl-online-offline-validations-test.e2e-spec.ts",
            // "./src/**/specs/spec6-cl-delete-cofirmation-modal-test.e2e-spec.ts",
            // "./src/**/specs/spec7-cl-delete-cofirmation-modal-ok-cancel-buttons-test.e2e-spec.ts",
    
            /***************************** System Level Tables *****************************/
    
            // './src/**/specs/spec1-system-level-table-default-validations-test.e2e-spec.ts',
            // './src/**/specs/spec2-new-table-button-test.e2e-spec.ts',
            // './src/**/specs/spec3-system-level-table-expand-collapse-test.e2e-spec.ts',
            // './src/**/specs/spec4-cost-type-table-navigation-from-system-tables-test.e2e-spec.ts',
            // './src/**/specs/spec5-wbs-page-navigation-from-system-tables-test.e2e-spec.ts',
            // './src/**/specs/spec6-units-table-navigation-from-system-tables-test.e2e-spec.ts',
            // './src/**/specs/spec7-sample-wbs-fundamental-checks-test.e2e-spec.ts',
            // './src/**/specs/spec8-verify-wbs-more-menu-content-test.e2e-spec.ts',
            // './src/**/specs/spec9-unused-wbs-online-offline-test.e2e-spec.ts',
            // './src/**/specs/spec10-wbs-in-use-online-offline-test.e2e-spec.ts',
            // './src/**/specs/spec11-cannot-take-wbs-offline-prompt-test.e2e-spec.ts',
            // './src/**/specs/spec12-wbs-delete-cofirmation-modal-test.e2e-spec.ts',
            // './src/**/specs/spec13-wbs-delete-cofirmation-modal-ok-cancel-buttons-test.e2e-spec.ts',
            // './src/**/specs/spec14-cant-delete-wbs-which-is-in-use-test.e2e-spec.ts',
            // './src/**/specs/spec15-delete-wbs-table-which-is-in-use-test.e2e-spec.ts',
            // './src/**/specs/spec16-cant-delete-wbs-prompt-test.e2e-spec.ts',
    
            /***************************** Projects Creation Page *****************************/
    
            // './src/**/spec1-projects-wizard-esc-button-validations-test.e2e-spec.ts',
            // './src/**/spec2-project-name-default-validation-test.e2e-spec.ts',
            // './src/**/spec3-blank-project-name-test.e2e-spec.ts',
            // './src/**/spec4-project-name-min-length-test.e2e-spec.ts',
            // './src/**/spec5-project-name-max-length-test.e2e-spec.ts',
            // './src/**/spec6-project-name-allowed-characters-validations-test.e2e-spec.ts',
            // './src/**/spec7-duplicate-project-name-validations-test.e2e-spec.ts',
            // './src/**/spec8-image-upload-validation-test.e2e-spec.ts',
            // './src/**/spec9-blank-project-code-test.e2e-spec.ts',
            // './src/**/spec10-project-code-min-length-test.e2e-spec.ts',
            // './src/**/spec11-project-code-max-length-test.e2e-spec.ts',
            // './src/**/spec12-project-code-supported-unsupported-characters-validations-test.e2e-spec.ts',
            // './src/**/spec13-project-type-combobox-validations-test.e2e-spec.ts',
            // './src/**/spec14-next-button-validations-test.e2e-spec.ts',
            // './src/**/spec15-location-fundamental-checks-test.e2e-spec.ts',
            // './src/**/spec16-architect-fundamental-checks-test.e2e-spec.ts',
            // './src/**/spec17-architect-min-length-test.e2e-spec.ts',
            // './src/**/spec18-architect-max-length-validation-test.e2e-spec.ts',
            // './src/**/spec19-architect-allowed-characters-validation-test.e2e-spec.ts',
            // './src/**/spec20-add-new-architect-test.e2e-spec.ts',
            // './src/**/spec21-project-duration-plus-minus-spinner-control-test.e2e-spec.ts',
            // './src/**/spec22-project-duration-spinner-control-text-input-area-test.e2e-spec.ts',
            // './src/**/spec23-client-name-fundamental-checks-test.e2e-spec.ts',
            // './src/**/spec24-client-name-min-length-validation-test.e2e-spec.ts',
            // './src/**/spec25-client-name-max-length-validation-test.e2e-spec.ts',
            // './src/**/spec26-client-name-allowed-characters-test.e2e-spec.ts',
            // './src/**/spec27-add-new-client-name-test.e2e-spec.ts',
            // './src/**/spec28-client-address-fundamental-test.e2e-spec.ts',
            // './src/**/spec29-client-address-gets-filled-based-on-client-name-test.e2e-spec.ts',
            // './src/**/spec30-blank-project-size-validation-test.e2e-spec.ts',
            // './src/**/spec31-project-size-min&max-length-test.e2e-spec.ts',
            // './src/**/spec32-project-size-unsupported-characters-validations-test.e2e-spec.ts',
    
            /***************************** Project Inventory Page *****************************/
    
            // './src/**/spec1-project-inventory-page-fundamental-check-test.e2e-spec.ts',
            // './src/**/spec2-folder-description-field-basic-validation-test.e2e-spec.ts',
            // './src/**/spec3-folder-description-allowed-characters-check-test.e2e-spec.ts',
            // './src/**/spec4-folder-description-max-length-check-test.e2e-spec.ts',
            // './src/**/spec5-add-drop-down-list-validations-test.e2e-spec.ts',
            // './src/**/spec6-add-folder-dialog-box-fundamental-check-test.e2e-spec.ts',
            // './src/**/spec7-folder-name-min&max-length-test.e2e-spec.ts',
            // './src/**/spec8-folder-name-allowed-characters-check-test.e2e-spec.ts',
            // './src/**/spec9-duplicate-folder-name-check-test.e2e-spec.ts',
            // './src/**/spec10-cancel-create-button-validation-test.e2e-spec.ts',
            // './src/**/spec11-newly-added-folder-fundamental-check-test.e2e-spec.ts',
            // './src/**/spec12-nested-folder-and-breadcrumb-test.e2e-spec.ts',
            // './src/**/spec13-estimate-folder-page-test.e2e-spec.ts',
    
            /***************************** Project Inventory Settings panel *****************************/
    
            // './src/**/specs/inventorySettingsPanel/spec1-blank-Project-name-settings-panel-test.e2e-spec.ts',
            // './src/**/specs/inventorySettingsPanel/spec2-project-name-settings-panel-min-length-test.e2e-spec.ts',
            // './src/**/specs/inventorySettingsPanel/spec3-project-name-settings-panel-max-length-test.e2e-spec.ts',
            // './src/**/specs/inventorySettingsPanel/spec4-project-name-settings-panel-allowed-characters-validations-test.e2e-spec.ts',
            // './src/**/specs/inventorySettingsPanel/spec5-duplicate-project-name-settings-panel-validations-test.e2e-spec.ts',
            // './src/**/specs/inventorySettingsPanel/spec6-location-fundamental-checks-settings-panel-test.e2e-spec.ts',
            // './src/**/specs/inventorySettingsPanel/spec7-architect-fundamental-checks-settings-panel-test.e2e-spec.ts',
            // './src/**/specs/inventorySettingsPanel/spec8-architect-min-length-settings-panel-test.e2e-spec.ts',
            // './src/**/specs/inventorySettingsPanel/spec9-architect-max-length-validation-settings-panel-test.e2e-spec.ts',
            // './src/**/specs/inventorySettingsPanel/spec10-architect-allowed-characters-validation-settings-panel-test.e2e-spec.ts',
            // './src/**/specs/inventorySettingsPanel/spec11-add-new-architect-settings-panel-test.e2e-spec.ts',
            // './src/**/specs/inventorySettingsPanel/spec12-project-duration-plus-minus-spinner-control-settings-panel-test.e2e-spec.ts',
            // './src/**/specs/inventorySettingsPanel/spec13-project-duration-spinner-control-text-input-area-settings-panel-test.e2e-spec.ts',
            // './src/**/specs/inventorySettingsPanel/spec14-client-name-settings-panel-fundamental-checks-test.e2e-spec.ts',
            // './src/**/specs/inventorySettingsPanel/spec15-client-name-settings-panel-min-length-validation-test.e2e-spec.ts',
            // './src/**/specs/inventorySettingsPanel/spec16-client-name-settings-panel-max-length-validation-test.e2e-spec.ts',
            // './src/**/specs/inventorySettingsPanel/spec17-client-name-settings-panel-allowed-characters-test.e2e-spec.ts',
            // './src/**/specs/inventorySettingsPanel/spec18-add-new-client-name-settings-panel-test.e2e-spec.ts',
            // './src/**/specs/inventorySettingsPanel/spec19-client-address-settings-panel-fundamental-checks-test.e2e-spec.ts',
            // './src/**/specs/inventorySettingsPanel/spec20-blank-project-size-settings-panel-validation-test.e2e-spec.ts',
            // './src/**/specs/inventorySettingsPanel/spec21-project-size-min&max-length-settings-panel-test.e2e-spec.ts',
            // './src/**/specs/inventorySettingsPanel/spec22-project-size-unsupported-characters-validations-settings-panel-test.e2e-spec.ts',
            // './src/**/specs/inventorySettingsPanel/spec23-miscellaneous-settings-panel-test.e2e-spec.ts'
    
            /***************************** Estimate Landing Page *****************************/
    
            // './src/**/spec1-sort-estimates-list-test.e2e-spec.ts',
            // './src/**/spec2-delete-all-estimate-test.e2e-spec.ts',
            // './src/**/spec3-validate-create-estimate-button-test.e2e-spec.ts',
            // './src/**/spec4-verify-the-order-of-estimate-test.e2e-spec.ts',
            // './src/**/spec5-newly-created-estimate-validations-test.e2e-spec.ts',
            // './src/**/spec6-estimate-delete-cofirmation-modal-test.e2e-spec.ts',
            // './src/**/spec7-estimate-delete-cofirmation-modal-ok-cancel-buttons-test.e2e-spec.ts',
            // './src/**/spec8-estimate-delete-undo-validations-test.e2e-spec.ts',
            // './src/**/spec9-duplicate-estimate-modal-fundamental-test.e2e-spec.ts',
            // './src/**/spec10-blank-estimate-name-test.e2e-spec.ts',
            // './src/**/spec11-estimate-name-min&max-length-test.e2e-spec.ts',
            // './src/**/spec12-duplicate-estimate-name-modal-test.e2e-spec.ts',
            // './src/**/spec13-estimate-name-allowed-characters-test.e2e-spec.ts',
            './src/**/spec14-estimate-duplicate-ok-button-validation-test.e2e-spec.ts'
    
            /***************************** CL Item Row *****************************/
    
            // './src/**/specs/itemRow/spec1-add-item-button-test.e2e-spec.ts',
            // './src/**/specs/itemRow/spec2-blank-item-code-test.e2e-spec.ts',
            // './src/**/specs/itemRow/spec3-add-new-item-test.e2e-spec.ts',
            // './src/**/specs/itemRow/spec4-item-expand-collapse-validations-test.e2e-spec.ts',
            // './src/**/specs/itemRow/spec5-item-code-min&max-length-validations-test.e2e-spec.ts',
            // './src/**/specs/itemRow/spec6-item-code-allowed-characters-validations-test.e2e-spec.ts',
            // './src/**/specs/itemRow/spec7-duplicate-item-code-validations-test.e2e-spec.ts',
            // './src/**/specs/itemRow/spec8-item-description-min&max-length-validations-test.e2e-spec.ts',
            // './src/**/specs/itemRow/spec9-item-description-allowed-characters-validations-test.e2e-spec.ts',
            // './src/**/specs/itemRow/spec10-item-units-combobox-validations-test.e2e-spec.ts',
            // './src/**/specs/itemRow/spec11-item-cost-category-combobox-validations-test.e2e-spec.ts',
            // './src/**/specs/itemRow/spec12-item-more-button-validations-test.e2e-spec.ts',
            // './src/**/specs/itemRow/spec13-item-delete-validations-test.e2e-spec.ts',
            // './src/**/specs/itemRow/spec14-item-undo-validations-test.e2e-spec.ts',
            // './src/**/specs/itemRow/spec15-item-duplicate-validations-test.e2e-spec.ts',
    
            /***************************** Items Page - WBS Container & WBS Tab *****************************/
    
            // './src/**/specs/wbsTab/spec1-items-page-wbs-container-and-wbs-tab-default-setup-test.e2e-spec.ts',
            // './src/**/specs/wbsTab/spec2-items-page-wbs-tab-gui-when-there-are-no-wbses-in-the-wbs-container-test.e2e-spec.ts',
            // './src/**/specs/wbsTab/spec3-items-page-add-wbs-button-test.e2e-spec.ts',
            // './src/**/specs/wbsTab/spec4-items-page-add-wbs-text-input-test.e2e-spec.ts',
            // './src/**/specs/wbsTab/spec5-items-page-selecting-a-wbs-suggestion-from-add-wbs-suggestions-list-test.e2e-spec.ts',
            // './src/**/specs/wbsTab/spec6-items-page-wbs-container-expand-collapse-test.e2e-spec.ts',
            // './src/**/specs/wbsTab/spec7-items-page-wbs-type-dropdown-list-test.e2e-spec.ts',
            // './src/**/specs/wbsTab/spec8-items-page-attribute-cl-item-to-wbs-test.e2e-spec.ts',
            // './src/**/specs/wbsTab/spec9-items-page-wbs-filter-test.e2e-spec.ts',
    
            /***************************** CL Settings Panel *****************************/
            // './src/**/specs/settingsPanel/spec1-blank-cl-name-settings-panel-test.e2e-spec.ts',
            // './src/**/specs/settingsPanel/spec2-cl-name-settings-panel-min-length-validation-test.e2e-spec.ts',
            // './src/**/specs/settingsPanel/spec3-cl-name-settings-panel-max-length-test.e2e-spec.ts',
            // './src/**/specs/settingsPanel/spec4-cl-name-settings-panel-allowed-characters-validations-test.e2e-spec.ts',
            // './src/**/specs/settingsPanel/spec5-duplicate-cl-name-settings-panel-validations-test.e2e-spec.ts',
            // './src/**/specs/settingsPanel/spec6-edit-cl-name-settings-panel-validations-test.e2e-spec.ts',
            // './src/**/specs/settingsPanel/spec7-settings-panel-toggle-validations-test.e2e-spec.ts',
            // './src/**/specs/settingsPanel/spec8-cost-center-modal-validation-test.e2e-spec.ts',
            // './src/**/specs/settingsPanel/spec9-cost-center-modal-ok-buttons-test.e2e-spec.ts',
            // './src/**/specs/settingsPanel/spec10-cost-center-remove-modal-validation-test.e2e-spec.ts',
            // './src/**/specs/settingsPanel/spec11-cost-center-remove-modal-remove-button-validation-test.e2e-spec.ts',
            // './src/**/specs/settingsPanel/spec12-wbs-remove-modal-validation-test.e2e-spec.ts',
            // './src/**/specs/settingsPanel/spec13-wbs-remove-modal-remove-button-validation-test.e2e-spec.ts',
            // './src/**/specs/settingsPanel/spec14-unable-to-disable-multi-dimensional-pricing-modal-test.e2e-spec.ts',
            // './src/**/specs/settingsPanel/spec15-settings-panel-editing-cost-center-chips-duplication-validations-test.e2e-spec.ts',
            // './src/**/specs/settingsPanel/spec16-settings-panel-cost-center-editing-characters-specialcharacters-validations-test.e2e-spec.ts',
            // './src/**/specs/settingsPanel/spec17-settings-panel-max-length-editing-cost-center-test.e2e-spec.ts',
    
            /***************************** CL Cost Tab / Cost center chips *****************************/
            // './src/**/specs/costTypeTab/spec1-cost-center-container-default-state-validation-test.e2e-spec.ts',
            // './src/**/specs/costTypeTab/spec2-add-cost-center-button-validation-test.e2e-spec.ts',
            // './src/**/specs/costTypeTab/spec3-add-new-cost-center-from-cost-center-container-test.e2e-spec.ts',
            // './src/**/specs/costTypeTab/spec4-cost-center-filter-validation-test.e2e-spec.ts',
            // './src/**/specs/costTypeTab/spec5-cost-center-chip-min&max-length-test.e2e-spec.ts',
            // './src/**/specs/costTypeTab/spec6-cost-center-field-allowed-characters-test.e2e-spec.ts',
            // './src/**/specs/costTypeTab/spec7-duplicate-cost-center-test.e2e-spec.ts',
            // './src/**/specs/costTypeTab/spec8-verify-the-order-of-cost-categories-in-costs-tab-test.e2e-spec.ts',
            // './src/**/specs/costTypeTab/spec9-chip-container-expand-collapse-validations-test.e2e-spec.ts',
            // './src/**/specs/costTypeTab/spec10-labor-cost-text-input-fields-test.e2e-spec.ts',
            // './src/**/specs/costTypeTab/spec11-equipment-cost-text-input-fields-test.e2e-spec.ts',
            // './src/**/specs/costTypeTab/spec12-material-cost-text-input-fields-test.e2e-spec.ts',
            // './src/**/specs/costTypeTab/spec13-subcontractor-cost-text-input-fields-test.e2e-spec.ts',
            // './src/**/specs/costTypeTab/spec14-others-cost-text-input-fields-test.e2e-spec.ts',
            // './src/**/specs/costTypeTab/spec15-grand-unit-cost-calculation-without-cost-centers-test.e2e-spec.ts',
            // './src/**/specs/costTypeTab/spec16-grand-unit-cost-calculation-at-cost-center-level-test.e2e-spec.ts',
            // './src/**/specs/costTypeTab/spec17-removing-cost-center-which-is-turned-on-and-its-impact-test.e2e-spec.ts',
            // './src/**/specs/costTypeTab/spec18-removing-cost-center-which-is-turned-off-and-its-impact-test.e2e-spec.ts'
    
            /***************************** Add Item To Estimate Dialog *****************************/
            // './src/**/specs/addEstimateItemDialog/spec1-add-estimate-item-dialog-default-setup-test.e2e-spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec2-cl-and-wbs-selection-and-its-impact-in-the-left-pane-test.e2e-spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec3-cl-dropdown-deleted-cost-center-and-cl-test.e2e-spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec4-wbs-dropdown-deleted-wbs-test.e2e-spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec5-validate-left-pane-and-middle-pane-when-no-work-breakdowns-defined-under-selected-wbs-test.e2e-spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec6-validate-left-and-middle-pane-when-no-wbs-available-for-selected-cl-e2e-spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec7-blank-left-pane-incomplete-wbs-test.e2e-spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec8-validate-middle-pane-test.e2e-spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec9-wbs-node-expand-collapse-validaitons-test.e2e-spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec10-select-CL-item-add-estimate-item-dialog-test.e2e-spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec11-cl-items-contiguous-selection-deselection-add-item-dialog-test.e2e-spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec12-cl-items-non-contiguous-selection-deselection-add-item-dialog-test.e2e-spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec13-edit-description-add-estimate-item-dialog-test.e2e.spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec14-blank-description-add-estimate-item-dialog-test.e2e.spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec15-max-length-check-item-description-add-estimate-item-dialog-test.e2e.spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec16-description-allowed-characters-check-add-estimate-item-dialog-test.e2e-spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec17-remove-item-which-is-displaying-its-edit-status-in-takeoff-pane-test.e2e.spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec18-remove-takeoff-item-add-estimate-item-dialog-test.e2e-spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec19-cl-and-wbs-persistance-check-add-estimate-item-dialog-test.e2e-spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec20-validate-active-cl-choice-when-persisted-cl-is-offline-test.e2e-spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec21-cancel-button-validation-test.e2e-spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec22-add-button-add-estimate-item-dialog-test.e2e-spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec23-validate-left-middle-and-right-pane-when-navigates-again-to-the-same-estimate-test.e2e-spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec24-add-attribute-button-validation-test.e2e-spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec25-other-estimate-wbses-to-not-display-in-the-add-attribute-section-test.e2e-spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec26-selecting-an-attribute-from-add-attribute-listbox-test.e2e-spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec27-search-text-input-add-attribute-wbs-type-drop-down-test.e2e-spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec28-add-wbs-attribute-for-the-selected-item-test.e2e.spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec29-attribute-row-expand-collapse-test.e2e.spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec30-duplicate-takeoff-item-test.e2e.spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec31-remove-wbs-attribution-test.e2e.spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec32-add-attribute-trash-icon-test.e2e.spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec33-remove-wbs-attribution-made-at-the-cost-library-level-test.e2e.spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec34-duplicate-takeoff-item-modal-fundamental-test.e2e-spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec35-duplicate-takeoff-item-modal-plus-spinner-validations-test.e2e-spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec36-duplicate-takeoff-item-modal-minus-spinner-validations-test.e2e-spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec37-duplicate-takeoff-item-modal-spinner-control-text-input-validations-test.e2e-spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec38-duplicate-takeoff-item-cancel-create-buttons-test.e2e-spec.ts'
            // './src/**/specs/addEstimateItemDialog/spec39-search-text-input-fundamental-checks-test.e2e-spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec40-search-text-input-miscellaneous-test.e2e-spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec41-selecting-the-suggested-item-test.e2e-spec.ts',
            // './src/**/specs/addEstimateItemDialog/spec42-suggested-items-and-headings-miscellaneous-test.e2e-spec.ts'
    
    
            /***************************** Est Grid *****************************/
    
            // './src/**/specs/grid/spec1-available-views-dropdown-test.e2e-spec.ts',
            // './src/**/specs/grid/spec2-different-views-and-its-impact-on-the-estimate-grid-test.e2e-spec.ts',
            // './src/**/specs/grid/spec3-edit-text-field-in-estimate-grid-test.e2e-spec.ts',
            // './src/**/specs/grid/spec4-edit-numeric-field-in-estimate-grid-test.e2e-spec.ts',
            // './src/**/specs/grid/spec5-sort-est-grid-by-clicking-on-column-headers-test.e2e-spec.ts',
            // './src/**/specs/grid/spec6-sort-est-grid-from-context-menu-test.e2e-spec.ts',
            // './src/**/specs/grid/spec7-sort-indicator-est-grid-test.e2e-spec.ts',
            // './src/**/specs/grid/spec8-hide-unhide-est-grid-column-test.e2e-spec.ts',
    
            /***************************** Insert Column *****************************/
    
            // './src/**/specs/insertColumn/spec1-accessing-insert-column-options-test.e2e-spec.ts',
            // './src/**/specs/insertColumn/spec2-default-state-of-insert-column-modal-test.e2e-spec.ts',
            // './src/**/specs/insertColumn/spec3-verify-the-content-of-insert-column-pop-up-test.e2e-spec.ts',
            // './src/**/specs/insertColumn/spec4-search-text-input-insert-column-modal-test.e2e-spec.ts',
            // './src/**/specs/insertColumn/spec5-inserting-column-test.e2e-spec.ts',
            // './src/**/specs/insertColumn/spec6-miscellaneous-insert-column-modal-test.e2e-spec.ts',
    
            /***************************** Manage Group/sort *****************************/
    
            // './src/**/specs/rightPanel/manageGroupSort/spec1-twine-view-default-sort-order-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/manageGroupSort/spec2-add-group-sort-button-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/manageGroupSort/spec3-newly-added-sort-row-fundamental-checks-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/manageGroupSort/spec4-expand-collapse-section-header-field-dropdownlist-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/manageGroupSort/spec5-verify-the-content-of-sort-group-by-field-dropdownlist-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/manageGroupSort/spec6-search-text-input-sort-group-dropdown-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/manageGroupSort/spec7-selecting-field-to-sort-on-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/manageGroupSort/spec8-validate-sort-order-remove-rearrange-sort-group-chips-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/manageGroupSort/spec9-unassigned-group-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/manageGroupSort/spec10-expand-collapse-group-header-rows-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/manageGroupSort/spec11-expand-collapse-sort-row-test.e2e-spec.ts'
    
            /***************************** Item Explorer *****************************/
    
            // './src/**/specs/itemExplorer/spec1-fundamental-check-test.e2e-spec.ts',
            // './src/**/specs/itemExplorer/spec2-item-code-min&max-length-validations-in-item-explorer-test.e2e-spec.ts',
            // './src/**/specs/itemExplorer/spec3-item-code-allowed-characters-validations-in-item-explorer-test.e2e-spec.ts',
            // './src/**/specs/itemExplorer/spec4-item-description-min&max-length-validations-in-item-explorer-test.e2e-spec.ts',
            // './src/**/specs/itemExplorer/spec5-item-description-allowed-characters-validations-in-item-explorer-test.e2e-spec.ts',
    
            // /***************************** Change View Name *****************************/
    
            // './src/**/specs/manageCurrentView/changeCurrentViewName/spec1-change-view-name-modal-test.e2e-spec.ts',
            // './src/**/specs/manageCurrentView/changeCurrentViewName/spec2-blank-view-name-test.e2e-spec.ts',
            // './src/**/specs/manageCurrentView/changeCurrentViewName/spec3-view-name-min&max-length-test.e2e-spec.ts',
            // './src/**/specs/manageCurrentView/changeCurrentViewName/spec4-duplicate check-test.e2e-spec.ts',
            // './src/**/specs/manageCurrentView/changeCurrentViewName/spec5-allowed-characters-check-test.e2e-spec.ts',
    
            /***************************** Right Panel User Interface *****************************/
    
            //   './src/**/specs/rightPanel/rightPanelUserInterface/spec1-estimate-info-menu-item-accessibility-test.e2e-spec.ts',
            //   './src/**/specs/rightPanel/rightPanelUserInterface/spec2-group-sort-menu-item-accessibility-test.e2e-spec.ts'
    
            // /***************************** Estimate WBS Creation *****************************/
    
            // './src/**/specs/rightPanel/estimateWBSCreation/spec1-create-new-button-validation-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estimateWBSCreation/spec2-estimate-wbs-creation-default-validation-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estimateWBSCreation/spec3-blank-estimate-wbs-name-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estimateWBSCreation/spec4-estimate-wbs-name-min&max-length-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estimateWBSCreation/spec5-duplicate-estimate-wbs-name-check-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estimateWBSCreation/spec6-allowed-characters-check-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estimateWBSCreation/spec7-estimate-wbs-plus-spinner-control-validations-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estimateWBSCreation/spec8-estimate-wbs-minus-spinner-control-validations-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estimateWBSCreation/spec9-estimate-wbs-spinner-control-text-input-area-validations-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estimateWBSCreation/spec10-default-estimate-wbs-level-names-validations-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estimateWBSCreation/spec11-estimate-wbs-level-name-text-field-fundamental-checks-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estimateWBSCreation/spec12-estimate-wbs-level-name-min&max-length-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estimateWBSCreation/spec13-estimate-wbs-level-name-allowed-characters-validations-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estimateWBSCreation/spec14-estimate-wbs-level-name-duplicate-check-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estimateWBSCreation/spec15-estimate-wbs-level-name-duplicate-check-numeric-input-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estimateWBSCreation/spec16-estimate-wbs-create-button-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estimateWBSCreation/spec17-estimate-wbs-cancel-button-test.e2e-spec.ts',
    
            // /***************************** Estimate WBS Panel *****************************/
    
            // './src/**/specs/rightPanel/estimateWBSes/spec1-newly-created-est-wbs-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estimateWBSes/spec2-verify-the-order-in-which-est-wbses-are-listed-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estimateWBSes/spec3-estimate-wbs-not-in-use-delete-cofirmation-modal-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estimateWBSes/spec4-confirm-delete-est-wbs-ok-cancel-button-test.e2e-spec.ts',
    
            /***************************** Estimate WBS Landing Page *****************************/
    
            // './src/**/specs/rightPanel/estimateWBSTable/spec1-estimate-wbs-landing-page-default-validation-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estimateWBSTable/spec2-estimate-wbs-landing-page-blank-code-field-validation-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estimateWBSTable/spec3-estimate-wbs-landing-page-code-field-min&max-length-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estimateWBSTable/spec4-estimate-wbs-landing-page-code-field-allowed-characters-validations-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estimateWBSTable/spec5-estimate-wbs-landing-page-description-min&max-length-verification-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estimateWBSTable/spec6-estimate-wbs-landing-page-description-allowed-chars-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estimateWBSTable/spec7-estimate-wbs-parent-level-duplicate-validations-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estimateWBSTable/spec8-estimate-wbs-child-level-duplicate-validations-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estimateWBSTable/spec9-settings-panel-blank-estimate-wbs-name-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estimateWBSTable/spec10-settings-panel-estimate-wbs-name-min&max-validation-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estimateWBSTable/spec11-settings-panel-estimate-wbs-name-allowed-characters-validations-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estimateWBSTable/spec12-settings-panel-duplicate-estimate-WBS-name-validations-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estimateWBSTable/spec13-settings-panel-default-estimate-wbs-level-names-validations-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estimateWBSTable/spec14-settings-panel-estimate-wbs-level-name-allowed-characters-validations-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estimateWBSTable/spec15-settings-panel-estimate-wbs-level-name-min&max-length-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estimateWBSTable/spec16-settings-panel-estimate-wbs-level-name-duplicate-check-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estimateWBSTable/spec17-estimate-wbs-expand-collapse-icon-validations-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estimateWBSTable/spec18-estimate-wbs-sort-test.e2e-spec.ts',
    
            /***************************** Right Panel Estimate Info *****************************/
    
            // './src/**/specs/rightPanel/estInfo/spec1-estimate-name-default-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estInfo/spec2-blank-estimate-name-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estInfo/spec3-estimate-name-min&max-length-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estInfo/spec4-estimate-name-allowed-characters-validations-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estInfo/spec5-duplicate-estimate-name-validations-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estInfo/spec6-units-dropdown-default-test.e2e-spec.ts',
            // './src/**/specs/rightPanel/estInfo/spec7-estimate-info-units-combobox-validations-test.e2e-spec.ts',
    
            // /***************************** Confirm Save View Prompt *****************************/
    
            // './src/**/specs/manageCurrentView/confirmSavePrompt/spec1-confirm-save-view-modal-test.e2e-spec.ts',
            // './src/**/specs/manageCurrentView/confirmSavePrompt/spec2-validate-save-button-system-defined-view-test.e2e-spec.ts',
            // './src/**/specs/manageCurrentView/confirmSavePrompt/spec3-validate-save-button-user-defined-view-test.e2e-spec.ts',
            // './src/**/specs/manageCurrentView/confirmSavePrompt/spec4-validate-confirm-save-prompt-upon-navigating-to-estimate-wbs-page-test.e2e-spec.ts',
    
    
            /***************************** Delete Current View *****************************/
    
            // './src/**/specs/manageCurrentView/deleteCurrentView/spec1-delete-current-view-cofirmation-modal-test.e2e-spec.ts',
            // './src/**/specs/manageCurrentView/deleteCurrentView/spec2-delete-current-view-cofirmation-modal-ok-cancel-buttons-test.e2e-spec.ts',
            // './src/**/specs/manageCurrentView/deleteCurrentView/spec3-verify-delete-view-test.e2e-spec.ts',
    
            /***************************** Save Current View As *****************************/
    
            // './src/**/specs/manageCurrentView/saveCurrentViewAs/spec1-save-current-view-as-modal-test.e2e-spec.ts',
            // './src/**/specs/manageCurrentView/saveCurrentViewAs/spec2-view-name-duplicate-check-test.e2e-spec.ts',
            // './src/**/specs/manageCurrentView/saveCurrentViewAs/spec3-replace-existing-view-test.e2e-spec.ts',
            // './src/**/specs/manageCurrentView/saveCurrentViewAs/spec4-duplicate-view-name-check-miscellaneous.e2e-spec.ts',
    
            /***************************** Duplicate Current View *****************************/
    
            // './src/**/specs/manageCurrentView/duplicateCurrentView/spec1-duplicate-current-view-modal-test.e2e-spec.ts',
            // './src/**/specs/manageCurrentView/duplicateCurrentView/spec2-blank-view-name-test.e2e-spec.ts',
            // './src/**/specs/manageCurrentView/duplicateCurrentView/spec3-view-name-min&max-length-test.e2e-spec.ts',
            // './src/**/specs/manageCurrentView/duplicateCurrentView/spec4-view-name-duplicate-check-test.e2e-spec.ts',
            // './src/**/specs/manageCurrentView/duplicateCurrentView/spec5-duplicate-view-name-check-miscellaneous.e2e-spec.ts',
            // './src/**/specs/manageCurrentView/duplicateCurrentView/spec6-duplicated-view-changes-should-not-get-reflected-in-orginal-view.e2e-spec.ts',
    
           
            // /***************************** Views *****************************/
    
            // './src/**/specs/views/spec1-views-dropdown-twine-views-test.e2e-spec.ts',
            // './src/**/specs/views/spec2-verify-default-columns-loaded-for-a-twine-view-test.e2e-spec.ts',
            // './src/**/specs/views/spec3-verify-estimate-items-listed-in-twine-views-test.e2e-spec.ts',
            // './src/**/specs/views/spec4-validate-edited-tag-test.e2e-spec.ts',
            // './src/**/specs/views/spec5-twine-view-default-sort-group-by-test.e2e-spec.ts'
    
            /***************************** Estimate Creation Wizard *****************************/
    
            // './src/**/spec1-estimate-creation-wizard-esc-button-test.e2e-spec.ts',
            // './src/**/spec2-estimate-creation-wizard-fundamental-test.e2e-spec.ts',
            // './src/**/spec3-blank-estimate-name-test.e2e-spec.ts',
            // './src/**/spec4-estimate-name-min&max-length-test.e2e-spec.ts',
            // './src/**/spec5-estimate-name-allowed-characters-validations-test.e2e-spec.ts',
            // './src/**/spec6-duplicate-estimate-name-validations-test.e2e-spec.ts',
            // "./src/**/spec7-blank-project-size-test.e2e-spec.ts",
            // "./src/**/spec8-estimate-project-size-min&max-length-test.e2e-spec.ts",
            // "./src/**/spec9-estimate-project-size-supported-unsupported-characters-validations-test.e2e-spec.ts",
            // "./src/**/spec10-estimate-units-combobox-validations-test.e2e-spec.ts",
            // "./src/**/spec11-create-button-validations-test.e2e-spec.ts",
    
            /***************************** Units Table *****************************/
    
            // './src/**/spec1-units-table-base-units-test.e2e-spec.ts',
            // './src/**/spec2-units-table-add-button-test.e2e-spec.ts',
            // './src/**/spec3-units-table-blank-unit-test.e2e-spec.ts',
            // './src/**/spec4-units-table-add-new-unit-test.e2e-spec.ts',
            // './src/**/spec5-units-table-unit-min-and-max-length-test.e2e-spec.ts',
            // './src/**/spec6-units-table-unit-allowed-characters-test.e2e-spec.ts',
            // './src/**/spec7-units-table-duplicate-unit-test.e2e-spec.ts',
            // './src/**/spec8-units-table-aliases-field-fundamental-checks-test.e2e-spec.ts',
            // './src/**/spec9-units-table-aliases-allowed-characters-test.e2e-spec.ts',
            // './src/**/spec10-units-table-aliases-min-max-length-test.e2e-spec.ts',
            // './src/**/spec11-units-table-aliases-duplicate-check-test.e2e-spec.ts',
            // './src/**/spec12-units-table-aliases-case-sensitive-test.e2e-spec.ts',
            // './src/**/spec13-units-table-description-max-length-test.e2e-spec.ts',
            // './src/**/spec14-units-table-description-allowed-characters-test.e2e-spec.ts',
            // './src/**/spec15-units-table-unit-type-and-system-combobox-test.e2e-spec.ts',
            // './src/**/spec16-units-table-default-conversion-unit-and-convert-to-combobox-test.e2e-spec.ts',
            // './src/**/spec17-units-table-convert-from-section-test.e2e-spec.ts',
            // './src/**/spec18-units-table-convert-to-section-test.e2e-spec.ts',
            // './src/**/spec19-units-table-edit-unit-which-is-in-use-in-another-uom-default-conversion-unit-test.e2e-spec.ts',
            // './src/**/spec20-units-table-edit-unit-which-is-in-use-in-another-uom-convert-to-test.e2e-spec.ts',
            // './src/**/spec21-units-table-delete-unit-which-is-in-use-in-another-uom-default-conversion-unit-test.e2e-spec.ts',
            // './src/**/spec22-units-table-delete-unit-which-is-in-use-in-another-uom-convert-to-unit-test.e2e-spec.ts',
            // './src/**/spec23-units-table-cannot-delete-unit-which-is-in-use-test.e2e-spec.ts',
            // './src/**/spec24-units-table-cannot-delete-unit-dialog-test.e2e-spec.ts',
            // './src/**/spec25-units-table-delete-unit-test.e2e-spec.ts',
            // './src/**/spec26-units-table-delete-unit-when-there-is-field-data-error-test.e2e-spec.ts',
            // './src/**/spec27-units-table-undo-delete-test.e2e-spec.ts',
            // './src/**/spec28-units-table-expand-collapse-unit-row-test.e2e-spec.ts'
    
            /***************************** WBS Table *****************************/
    
            // './src/**/spec1-verify-wbs-items-ux-test.e2e-spec.ts',
            // './src/**/spec2-either-code-or-description-is-required-test.e2e-spec.ts',
            // './src/**/spec3-code-field-min&max-length-test.e2e-spec.ts',
            // './src/**/spec4-code-field-allowed-characters-validations-test.e2e-spec.ts',
            // './src/**/spec5-description-field-min&max-length-test.e2e-spec.ts',
            // './src/**/spec6-description-field-allowed-characters-validations-test.e2e-spec.ts',
            // './src/**/spec7-parent-level-duplicate-validations-test.e2e-spec.ts',
            // './src/**/spec8-child-level-duplicate-validations-test.e2e-spec.ts',
            // './src/**/spec9-wbs-delete-cofirmation-modal-test.e2e-spec.ts',
            // './src/**/spec10-wbs-delete-cofirmation-modal-delete-cancel-buttons-test.e2e-spec.ts',
            // './src/**/spec11-wbs-expand-collapse-validaitons-test.e2e-spec.ts',
            // './src/**/spec12-blank-wbs-name-settings-panel-test.e2e-spec.ts',
            // './src/**/spec13-wbs-name-settings-panel-min&max-validation-test.e2e-spec.ts',
            // './src/**/spec14-wbs-name-settings-panel-allowed-characters-validations-test.e2e-spec.ts',
            // './src/**/spec15-duplicate-WBS-name-settings-panel-validations-test.e2e-spec.ts',
            // './src/**/spec16-settings-panel-default-wbs-level-names-validations-test.e2e-spec.ts',
            // './src/**/spec17-settings-panel-wbs-level-name-min&max-length-test.e2e-spec.ts',
            // './src/**/spec18-settings-panel-wbs-level-name-allowed-characters-validations-test.e2e-spec.ts',
            // './src/**/spec19-settings-panel-wbs-level-name-duplicate-check-test.e2e-spec.ts',
            // './src/**/spec20-wbs-sort-test.e2e-spec.ts',
            // './src/**/spec21-cannot-delete-wbs-hierarchy-modal-test.e2e-spec.ts',
            // './src/**/spec22-cannot-delete-wbs-hierarchy1-test.e2e-spec.ts',
            // './src/**/spec23-cannot-delete-wbs-hierarchy2-test.e2e-spec.ts',
            // './src/**/spec24-cannot-delete-wbs-hierarchy3-test.e2e-spec.ts',
    
            /***************************** Cost Type Table *****************************/
    
            // './src/**/spec1-validate-cost-types-breadcrumb-test.e2e-spec.ts',
            // './src/**/spec2-validate-cost-type-table-add-button-test.e2e-spec.ts',
            // './src/**/spec3-validate-mandatory-fields-test.e2e-spec.ts',
            // './src/**/spec4-add-new-cost-category-test.e2e-spec.ts',
            // './src/**/spec5-cost-category-name-field-min-length-test.e2e-spec.ts',
            // './src/**/spec6-cost-category-name-max-length-test.e2e-spec.ts',
            // './src/**/spec7-cost-category-name-allowed-characters-test.e2e-spec.ts',
            // './src/**/spec8-duplicate-cost-category-name-test.e2e-spec.ts',
            // './src/**/spec9-validate-cost-type-dropdown-test.e2e-spec.ts',
            // './src/**/spec10-cost-category-more-menu-test.e2e-spec.ts',
            // './src/**/spec11-delete-cost-category-test.e2e-spec.ts',
            // './src/**/spec12-duplicate-cost-category-test.e2e-spec.ts',
            // './src/**/spec13-cannot-change-cost-type-test.e2e-spec.ts',
            // './src/**/spec14-can-delete-a-ct-which-is-in-use-by-one-or-more-cl-item-test.e2e-spec.ts',
            // './src/**/spec15-deleting-a-cc-which-is-in-use-by-cl-item-and-its-impact-test.e2e-spec.ts',
            // './src/**/spec16-can-change-cost-type-after-removing-its-association-with-a-cl-test.e2e-spec.ts',
            // './src/**/spec17-edit-the-cc-name-which-is-in-use-by-a-cl-item-test.e2e-spec.ts',
            // './src/**/spec18-cannot-change-cost-category-test.e2e-spec.ts',
    
        ]
    },

    jasmineNodeOpts: {
        defaultTimeoutInterval: 230000000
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
        // browser.get("https://dev-twine.trimbleplatform.ninja/");
        browser.get("https://stg-twine.trimbleplatform.ninja/");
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