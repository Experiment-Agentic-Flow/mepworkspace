import { element, by, browser, protractor } from "protractor";
import { Common } from "../utils/common.util";
import { Libraries } from "../pageObjects/librariesPage";
import { BrowserWaitHelper } from "../utils/browserWaitHelper.util";
import { MyGlobals } from '../../../twineui-e2e/globals';

const common = new Common();
const jsonItemsAssemblies = require('../testData/itemsAssembliesData.json');
const jsonItemsPage = require('../testData/itemsAssembliesData.json');
const libraries = new Libraries();
const browserWaitHelper = new BrowserWaitHelper();

const jsonCostLibrarySectionData = require('../testData/costLibrarySectionData.json');
const jsonCostLibraryCreationWizard = require('../testData/costLibraryCreationWizardData.json')

export class ItemsAssemblies {
    costLibraryPageHeader = element(by.id("title-header-text"));
    costLibrariesBreadcrumb = element(by.id("bcrumb0"));
    costLibraryName = element(by.id("bcrumb1"));
    tableItemCodeColumn = element.all(by.css("div[class='column-heading-cell']")).get(0);
    tableDescriptionColumn = element.all(by.css("div[class='column-heading-cell']")).get(1);
    tableFormulaColumn = element.all(by.css("div[class='column-heading-cell']")).get(2);
    tableUnitColumn = element.all(by.css("div[class='column-heading-cell']")).get(3);
    tableCostCategoryColumn = element.all(by.css("div[class='column-heading-cell']")).get(4);
    gearIcon = element(by.css("i[class='ticons ticons-settings']"));
    toolTipGearIcon = element(by.id("settingsButton"));
    gridIcon = element(by.css("i[class='ticons ticons-model_grid']"));
    toolTipGridFormViewIcon = element(by.id("gridon"));
    filterIcon = element(by.css("div[id='filterSvg']"));
    toolTipFilterIcon = element(by.id("filterButton"));
    addButton = element(by.css("primary-button[id='add-item']"));
    costCenterLabel = element(by.css("span[id='panelCostCenters-title']"));
    wbsLabel = element(by.css("span[id='panelWbsTypes-title']"));
    costCenterAddIcon = element(by.css("button[id='panelCostCentersAddButton']"));
    wbsAddIcon = element(by.css("button[id='panelWbsTypesAddButton']"));
    costCenterTextBox = element(by.id("panelCostCenters-editor"));
    wbsTextBoxDropdownItem = element(by.id("panelWbsTypes-editor-input-suggestions-option-0"));
    borderBottomCCChip = element(by.id("panelCostCenters-editorBar"));
    costCenterErrorMsg = element(by.css("div[id='panelCostCentersError']"));
    costCenterChips = element.all(by.css("chip > div[id*='panelCostCenters-']"));
    wbsChips = element.all(by.css("chip > div[id*='panelWbsTypes-']"));
    costCenterChipIcon = element.all(by.css("mat-icon[id*='-chip-left-icon']"));
    moreButton = element.all(by.css("button[class='dropdown-toggle d-flex flex-row more-button']"));
    moreButtonDropDownList = element.all(by.css("ul[id='List']"));
    moreButtonDropDownListItems = element.all(by.css("more-menu > div > ul > li > a"));
    duplicateOption = element.all(by.css("a[title='Duplicate']"));
    deleteOption = element.all(by.css("a[title='Delete']"));
    itemRows = element.all(by.css("div[class='item-row-container']"));
    itemCodeBorderBottom = element.all(by.css("div[id*='codeBar']"));
    itemCodeInputText = element.all(by.css("input[id*=':code']"));
    costCategoryDropdown = element.all(by.css("button[id*=':costTypesButton']"));
    cCDropdownListItem = element.all(by.css("a[class='dropdown-item dropdown-item-padding useEllipses centerVertical'] span[title]"));
    cCDropdownListItem1Dropbox = element.all(by.css("custom-checkbox[ng-reflect-id='item--costTypesSuggestions-che']")).get(0);
    costFieldPlaceholder1 = element.all(by.css("div[class='nocost-text']")).get(0);
    costFieldPlaceholder2 = element.all(by.css("div[class='nocost-text']")).get(1);
    costTypeRowLabel = element.all(by.css("span[id*=':COSTLABEL']"));
    costTabLayout = element(by.css("div[id*='-tab1content']"));
    itemRowExpandIcon = element.all(by.css("i[class='ticons ticons-chevron_down']"));
    itemRowCollapseIcon = element.all(by.css("i[class='ticons ticons-chevron_right']"));
    costTypeTab = element(by.css("div[id*='-tab1']"));
    wbsTab = element(by.css("div[id*='-tab2']"));
    itemsPageSnackbar = element(by.css("tr td[class='snacktext']"));
    snackBarUndo = element(by.css("#snackbar-btn-txt"));
    settingsPanel = element(by.css("div[id='panel']"));
    toolTipSettingsPanelCloseIcon = element(by.id("close"));
    settingsPanelCloseIcon = element(by.css("div[id='closeButton']"));
    settingsPanelEditIcon = element(by.css("div[id='edit-btn']"));
    settingsPanelCLNameField = element(by.css("input[id='name-']"));
    settingsPanelCLNameFieldBorderBottom = element(by.css("div[id='name-Bar']"));
    settingsPanelCLNameError = element(by.css("div[id='name-Error']"));
    settingsPanelLastModifiedText = element(by.css("div[id='attribute-Last Modified']"));
    settingsPanelLastModifiedField = element(by.id("attribute-Last Modified-value"));
    settingsPanelLastModifiedByText = element(by.css("div[id='attribute-Last Modified By']"));
    settingsPanelCreatedOnText = element(by.css("div[id='attribute-Created On']"));
    settingsPanelCLSharingHeader = element.all(by.css("h1[class='card-title']")).get(0);
    settingsPanelCLSharingToggle = element.all(by.css("div[id='toggleOnlineSwitch']"));
    settingsPanelCLSharingToggleStatus = element(by.id("online-text"));
    settingsPanelCLSharingHintText = element.all(by.css("div[class='d-flex flex-row justify-content-between align-items-center']"));
    settingsPanelManageWBSHeader = element.all(by.css("h1[class='card-title']")).get(1);
    settingsPanelManageWBSHintText = element.all(by.css("p[class='card-text']")).get(0);
    settingsPanelMultiPricingHeader = element.all(by.css("h1[class='card-title']")).get(2);
    settingsPanelMultiPricingToggle = element.all(by.css("div[id='togglePricingSwitch']"));
    settingsPanelMultiPricingToggleFieldLabel = element(by.css("span[id='enabled-text']"));
    settingsPanelMultiPricingHintText = element.all(by.css("div[class='d-flex flex-row justify-content-between']"));
    settingsPanelManageCostCenterHeader = element.all(by.css("h1[class='card-title']")).get(3);
    settingsPanelManageCostCenterHintText = element.all(by.css("p[class='card-text']")).get(1);
    settingsPanelcostCenterChip = element.all(by.css("chip-lite-delete[id*='-costCenter']"));
    settingsPanelcostCenterChipHoverState = element.all(by.css("div[class='chip-lite']")).get(1);
    settingsPanelWBSChip = element.all(by.css("chip-lite-delete[id*='-wbsType']"));
    chipRemoveIcon = element.all(by.css("mat-icon[id='chip-delete-icon']"));
    itemCodeError = element(by.id("item--codeError"));
    expandCollapseIcon = element(by.css("i[class = 'ticons ticons-chevron_down']"));
    itemDescriptionInputText = element(by.css("input[id*=':description']"));
    confirmationBox = element(by.id("dialog-bs-confirm"));
    confirmationBoxTitle = element(by.id("title-bs-confirm"));
    confirmationBoxTextboxLabel = element(by.id("label-bs-confirm"));
    confirmationBoxCancelButton = element(by.id("cancel-bs-confirmButton"));
    confirmationBoxRemoveOkButton = element(by.id("ok-bs-confirmButton"));
    confirmationBoxTextbox = element(by.id("logic-bs-confirm"));
    confirmationBoxHintText = element(by.id("paragraphs-bs-confirm"));
    confirmationBoxErrorString = element(by.id("bs-confirmError"));
    multiPricingEnableHintText = element.all(by.css("div[id='paragraphs-bs-confirm'] > div"));
    multiPricingDisableConfirmationBox = element(by.id("dialog-bs-simple"));
    multiPricingDisableConfirmationBoxTitle = element(by.id("title-bs-simple"));
    multiPricingDisableConfirmationBoxRemoveOkButton = element(by.id("ok-bs-simpleButton"));
    multiPricingDisableConfirmationBoxHintText = element(by.id("paragraphs-bs-simple"));


    //Method to verify whether only duplicate option is visible while clicking more button when the row count is 1
    MakeSureMoreButtonHasOnlyDuplicateOptionWhenRowCountIsOne(): any {
        common.retrieveCount(this.moreButton);
        if (MyGlobals.retrievedCount > 1) {
            for (let i = MyGlobals.retrievedCount; i > 1; i--) {
                this.moreButton.first().click().then(() => {
                    this.moreButtonDropDownListItems.getText().then((item) => {
                        expect(item).toEqual(jsonItemsAssemblies.dropDownListItems.moreButtonDropDownListItems)
                    }).then(() => {
                        this.itemCodeInputText.first().getAttribute("ng-reflect-model").then((txt) => {
                            MyGlobals.itemCode = txt;
                            this.deleteOption.first().click();
                        }).then(() => {
                            this.retrieveItemsList();
                        }).then(() => {
                            expect(MyGlobals.itemsList).not.toContain(MyGlobals.itemCode);
                        })
                    })
                })
            }
        }
        else if (MyGlobals.retrievedCount === 1) {
            this.moreButton.first().click().then(() => {
                this.moreButtonDropDownList.first().getText().then((item) => {
                    expect(item).not.toContain(jsonItemsAssemblies.expectedText.deleteText)
                })
            })
        }
    }

    //Method to retrieve available cost category list
    async retrieveItemsList(): Promise<any> {
        const arr = [];
        await this.itemCodeInputText.each((item) => {
            common.mouseMove(item);
            item.getAttribute("ng-reflect-model").then((txt) => {
                arr.push(txt);
                MyGlobals.itemsList = arr;
            })
        })
        return MyGlobals.itemsList;
    }

    //Method to retrieve item row count before adding a new item
    async retrieveItemRowCountBeforeAdditionDeletionDuplication(): Promise<number> {
        await common.retrieveCount(this.itemRows).then(() => {
            MyGlobals.ItemRowCountBeforeAdditionDeletionDuplication = MyGlobals.retrievedCount;
        })
        return MyGlobals.ItemRowCountBeforeAdditionDeletionDuplication;
    }

    //Method to retrieve item row count after adding a new item
    async retrieveItemRowCountAfterAdditionDeletionDuplication(): Promise<number> {
        await common.retrieveCount(this.itemRows).then(() => {
            MyGlobals.ItemRowCountAfterAdditionDeletionDuplication = MyGlobals.retrievedCount;
        })
        return MyGlobals.ItemRowCountAfterAdditionDeletionDuplication;
    }

    // Method to verify that the deleted item row gets displayed once the user selects undo from the snackbar
    verifyUndoDelete(): void {
        const title = MyGlobals.newItemCode;
        const deletedItem = element(by.xpath('//input[@ng-reflect-model="' + title + '"]'));
        this.snackBarUndo.click();
        expect(deletedItem.isDisplayed()).toBeTruthy();
    }

    // Method to verify the presence of gear, Tile view and filter icons
    verifyThePresenceOfGearTileViewFilterIcons(): any {
        expect(this.gearIcon.isDisplayed()).toBeTruthy();
        expect(this.gridIcon.isDisplayed()).toBeTruthy();
        expect(this.filterIcon.isDisplayed()).toBeTruthy();
    }

    //Method to verify the presence of tooltip on hovering over gear, Tile view and filter icons
    verifyThePresenceOfTooltipOnHover(): any {
        common.retrieveElementAttributeValueAndCompareItWithExpected(this.toolTipGearIcon, 'title', jsonItemsPage.tooltip.gearIcon);
        common.retrieveElementAttributeValueAndCompareItWithExpected(this.toolTipGridFormViewIcon, 'title', jsonItemsPage.tooltip.tileIcon);
        common.retrieveElementAttributeValueAndCompareItWithExpected(this.toolTipFilterIcon, 'title', jsonItemsPage.tooltip.filterIcon);
    }

    //Method to make sure that cost center field doesn't allow more than 30 characters
    ensureCCChipFieldAllowsOnly30Characters(thirtyOneCharCostCenter): void {
        const title = thirtyOneCharCostCenter;
        const costCenterWith31CharacterInput = element(by.css("div[class='chip centerVertical d-flex flex-row bd-highlight'][title='" + title + "']"))
        expect(costCenterWith31CharacterInput.isPresent()).toBeFalsy();
    }

    //Method to make sure that the changes made to the cost library name via settings panel gets reflected in breadcrumb and cost library tile
    ensureChangesMadeToCLNameGetsReflectedInBreadcrumbAndCLTile(): void {
        this.settingsPanelEditIcon.click();
        browser.driver.switchTo().activeElement().clear();
        this.settingsPanelCLNameField.sendKeys(common.fnRandomChar()).then(() => {
            browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
            this.settingsPanelCLNameField.getAttribute("title").then((editedCLName) => {
                browser.sleep(2000);
                expect(this.costLibraryName.getText()).toBe(editedCLName);
                this.costLibrariesBreadcrumb.click().then(() => {
                    browser.sleep(2000);
                    browserWaitHelper.waitForTextToBePresentInElement(libraries.librariesHeader, jsonCostLibrarySectionData.headers.pageHeader);
                    expect(libraries.newlyCreatedCostLibraryName.getText()).toBe(editedCLName);
                })
            })
        })
    }


    //Method to verify the UI components of Setting panel
    verifyTheUIComponentsOfSettingsPanel(): void {
        common.retrieveStringAndCompareItWithExpected(this.settingsPanelLastModifiedText, jsonItemsPage.settingsPanel.lastModifiedText);
        common.retrieveStringAndCompareItWithExpected(this.settingsPanelLastModifiedByText, jsonItemsPage.settingsPanel.lastModifiedByText);
        common.retrieveStringAndCompareItWithExpected(this.settingsPanelCreatedOnText, jsonItemsPage.settingsPanel.createdOnText);
        common.retrieveStringAndCompareItWithExpected(this.settingsPanelCLSharingHeader, jsonItemsPage.settingsPanel.costLibrarySharingHeader);
        common.retrieveStringAndCompareItWithExpected(this.settingsPanelCLSharingHintText, jsonItemsPage.settingsPanel.costLibrarySharingHintText);
        common.retrieveStringAndCompareItWithExpected(this.settingsPanelManageWBSHeader, jsonItemsPage.settingsPanel.manageWBSHeader);
        common.retrieveStringAndCompareItWithExpected(this.settingsPanelManageWBSHintText, jsonItemsPage.settingsPanel.manageWBSHintText);
        common.mouseMove(this.settingsPanelManageCostCenterHintText);
        common.retrieveStringAndCompareItWithExpected(this.settingsPanelMultiPricingHeader, jsonItemsPage.settingsPanel.multiDimesionalPricingHeader);
        common.retrieveStringAndCompareItWithExpected(this.settingsPanelMultiPricingHintText, jsonItemsPage.settingsPanel.multiDimesionalPricingHintText);
        common.retrieveStringAndCompareItWithExpected(this.settingsPanelManageCostCenterHeader, jsonItemsPage.settingsPanel.manageCCHeader);
        common.retrieveStringAndCompareItWithExpected(this.settingsPanelManageCostCenterHintText, jsonItemsPage.settingsPanel.manageCCHintText);
    }

    //Method to verify the UI components of settings panel confirmation box
    verifyTheUIComponentsOfSettingsPanelConfirmationBox(title, hintText, label, cancelButton, textbox, removeButton, expectedTitle, expectedHintText, expectedLabel, expectedBtnTextCancel, expectedBtnTextRemove): void {
        common.retrieveStringAndCompareItWithExpected(title, expectedTitle);
        common.retrieveStringAndCompareItWithExpected(hintText, expectedHintText);
        common.retrieveStringAndCompareItWithExpected(label, expectedLabel);
        common.retrieveStringAndCompareItWithExpected(cancelButton, expectedBtnTextCancel);
        expect(textbox.isDisplayed()).toBeTruthy();
        common.retrieveStringAndCompareItWithExpected(removeButton, expectedBtnTextRemove);
    }

    //Method to check whether adding cost centers from the items page reflects in settings panel
    ensureSettingsPanelIsUpdatedWithNewlyAddedCC(): void {
        common.retrieveCurrentSystemDate();
        common.retrieveCurrentSysDateAndSubtractOneMinuteFromIt();
        common.retrieveCurrentSysDateAndAddAMinuteToIt();
        common.mouseMove(this.settingsPanelcostCenterChip.get(0));
        browserWaitHelper.waitForTextToBePresentInElement(this.settingsPanelcostCenterChip.get(1), jsonCostLibraryCreationWizard.textInput.ccValidInput2);
        browserWaitHelper.waitForTextToBePresentInElement(this.settingsPanelcostCenterChip.get(2), jsonCostLibraryCreationWizard.textInput.ccValidInput3);
        browserWaitHelper.waitForTextToBePresentInElement(this.settingsPanelcostCenterChip.get(3), jsonCostLibraryCreationWizard.textInput.ccValidInput4);
        browserWaitHelper.waitForTextToBePresentInElement(this.settingsPanelcostCenterChip.get(4), jsonCostLibraryCreationWizard.textInput.ccValidInput5);
        browser.sleep(2000);
        common.mouseMove(this.settingsPanelCloseIcon);
        this.settingsPanelCloseIcon.click();
    }

    //Method to Verify whether user is able to add new cost centers from items page
    verifyUserIsAbleToAddNewCostCentersFromItemsPage(): void {
        this.costCenterAddIcon.click();
        this.costCenterTextBox.sendKeys(jsonCostLibraryCreationWizard.textInput.ccValidInput2);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
        browserWaitHelper.waitForTextToBePresentInElement(this.costCenterChips.get(1), jsonCostLibraryCreationWizard.textInput.ccValidInput2);
        this.costCenterAddIcon.click();
        this.costCenterTextBox.sendKeys(jsonCostLibraryCreationWizard.textInput.ccValidInput3);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
        browserWaitHelper.waitForTextToBePresentInElement(this.costCenterChips.get(2), jsonCostLibraryCreationWizard.textInput.ccValidInput3);
        this.costCenterAddIcon.click();
        this.costCenterTextBox.sendKeys(jsonCostLibraryCreationWizard.textInput.ccValidInput4);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
        this.costCenterAddIcon.click();
        this.costCenterTextBox.sendKeys(jsonCostLibraryCreationWizard.textInput.ccValidInput5);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER).then(() => {
            this.gearIcon.click();
        })
    }

    //Method to verify whether user is be able to save the edited name of the cost library after hitting ENTER/TAB key
    verifyTheAcceptanceOfEditedDuplicateNameInClNameField(): void {
        this.settingsPanelCLNameField.click();
        common.clearTextFieldAndInputText(this.settingsPanelCLNameField, jsonItemsPage.settingsPanel.editedDuplicateCostLibraryName);
        common.borderBottomBlue(this.settingsPanelCLNameFieldBorderBottom);
        browser.sleep(4000);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER).then(() => {
            this.settingsPanelCLNameField.getAttribute("title").then((Text) => {
                MyGlobals.editedCLName = Text;
            })
            common.retrieveCurrentSystemDate();
            common.retrieveCurrentSysDateAndSubtractOneMinuteFromIt();
            common.retrieveCurrentSysDateAndAddAMinuteToIt();
        })
    }

    //Method to retrieve cost center chip count before adding a new cost category
    async retrieveCostCenterChipCountBeforeAdditionDeletion(): Promise<number> {
        await common.retrieveCount(this.costCenterChips).then(() => {
            MyGlobals.costCenterChipCountBeforeAdditionDeletion = MyGlobals.retrievedCount;
        })
        return MyGlobals.costCenterChipCountBeforeAdditionDeletion;
    }

    //Method to retrieve cost category count before adding a new cost category
    async retrieveCostCenterChipCountAfterAdditionDeletion(): Promise<number> {
        await common.retrieveCount(this.costCenterChips).then(() => {
            MyGlobals.costCenterChipCountAfterAdditionDeletion = MyGlobals.retrievedCount;
        })
        return MyGlobals.costCenterChipCountAfterAdditionDeletion;
    }

    //Method to verify whether new cost center chip cannot be added when there is a error message in the chip text field
    verifyNewccChipCannotBeAddedWhenThereIsErrorMessageInChipTextField(): void {
        this.costCenterAddIcon.click();
        this.costCenterTextBox.sendKeys(jsonCostLibraryCreationWizard.textInput.ccValidInput1);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
        common.borderBottomRed(this.borderBottomCCChip);
        common.retrieveStringAndCompareItWithExpected(this.costCenterErrorMsg, jsonCostLibraryCreationWizard.errorString.duplicationErrorCC);
        browser.driver.switchTo().activeElement().clear();
        this.retrieveCostCenterChipCountAfterAdditionDeletion().then(() => {
            expect(this.costCenterChips.count()).toEqual(MyGlobals.costCenterChipCountAfterAdditionDeletion);
        })
    }

    //Method to verify whether the added cost center gets reflected in item row
    verifyUpdationOfCostCenterInItemRow(): void {
        this.addButton.click().then(() => {
            common.borderBottomBlue(this.itemCodeInputText);
        })
        browser.driver.switchTo().activeElement().sendKeys(common.fnRandomChar(), protractor.Key.TAB).then(() => {
            browser.sleep(3000);
            common.retrieveCurrentSystemDate();
            common.retrieveCurrentSysDateAndSubtractOneMinuteFromIt();
            common.retrieveCurrentSysDateAndAddAMinuteToIt();
            this.costCategoryDropdown.get(0).click().then(() => {
                this.cCDropdownListItem.first().click();
                browser.sleep(5000);
                expect(this.costTypeRowLabel.get(0).getText()).toContain(jsonCostLibraryCreationWizard.textInput.ccValidInput1);
            })
        });
    }

    //Method to verify the updation of cost type tab when the user selects multiple cost categories
    verifyUpdationOfCostCategoryInItemRow(): void {
        this.costCategoryDropdown.get(0).click().then(() => {
            this.cCDropdownListItem.get(1).click();
            this.cCDropdownListItem.get(2).click();
            browser.sleep(3000);
        })
        this.cCDropdownListItem.get(1).getText().then((costLabel) => {
            MyGlobals.costRowFieldLabel = costLabel;
            common.mouseMove(this.costTypeRowLabel.get(1));
            expect(this.costTypeRowLabel.get(6).getText()).toContain(MyGlobals.costRowFieldLabel);
        })
        this.cCDropdownListItem.get(2).getText().then((costLabel) => {
            MyGlobals.costRowFieldLabel = costLabel;
            common.mouseMove(this.costTypeRowLabel.get(2));
            expect(this.costTypeRowLabel.get(12).getText()).toContain(MyGlobals.costRowFieldLabel);
        })
    }

    //Method to verify the UI aspects of reassignment of ost type confirmation box
    verifyUIAspectsOfReassignmentOfCostTypeConfirmationBox(): void {
        const title = MyGlobals.editedCLName;
        const confirmationBoxHintText = "Removing the last cost center/location will result in all cost type information in " + title + " being reassigned to the system default, and multi-dimensional pricing being disabled.";
        this.verifyTheUIComponentsOfSettingsPanelConfirmationBox(this.confirmationBoxTitle, this.confirmationBoxHintText, this.confirmationBoxTextboxLabel, this.confirmationBoxCancelButton, this.confirmationBoxTextbox, this.confirmationBoxRemoveOkButton, jsonItemsPage.confirmationBox.removeLastCostCenterTitle, confirmationBoxHintText, jsonItemsPage.confirmationBox.removeTextboxLabel, jsonItemsPage.confirmationBox.cancelButton, jsonItemsPage.confirmationBox.okButton);
    }

    //Method to verify the UI aspects of multi-dimensional pricing enale confirmation box
    verifyUIAspectsOfMultiPricingEnableConfirmationBox(): void {
        const title = MyGlobals.editedCLName;
        const confirmationBoxHintText = "You currently have items in " + title + " that are not yet assigned to a cost center or location.";
        this.verifyTheUIComponentsOfSettingsPanelConfirmationBox(this.confirmationBoxTitle, this.multiPricingEnableHintText.get(0), this.confirmationBoxTextboxLabel, this.confirmationBoxCancelButton, this.confirmationBoxTextbox, this.confirmationBoxRemoveOkButton, jsonItemsPage.confirmationBox.multiDimesionalPricingEnableTitle, confirmationBoxHintText, jsonItemsPage.confirmationBox.multiDimesionalPricingEnableTextboxLabel, jsonItemsPage.confirmationBox.cancelButton, jsonItemsPage.confirmationBox.okButton);
    }

    //Method to verify whether error string doesn't get retained in confirmation box
    verifyErrorStringDoesNotRetainInConfirmationBox(): void {
        this.settingsPanelMultiPricingToggle.click()
        common.clearTextFieldAndInputText(this.confirmationBoxTextbox, protractor.Key.SPACE);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        common.borderBottomRed(this.confirmationBoxErrorString);
        this.confirmationBoxCancelButton.click();
        this.settingsPanelMultiPricingToggle.click();
        common.borderBottomBlue(this.confirmationBoxTextbox);
    }


    // //Method to make sure remove button is enabled upon entering valid text
    // verifyTheEnableStateOfRemoveButtonInConfirmationBox(): void {
    //     this.confirmationBoxTextbox.sendKeys(jsonItemsPage.confirmationBox.randomText).then(()=>{
    //     common.retrieveColor(this.confirmationBoxRemoveOkButton, "background-color", jsonItemsPage.colorCodeRgb.confirmationBoxRemoveOkButtonDefault, jsonItemsPage.colorCodeRgba.confirmationBoxRemoveOkButtonDefault);
    //     common.clearTextFieldAndInputText(this.confirmationBoxTextbox, jsonItemsPage.confirmationBox.removeTextSmallLetter)
    //     common.retrieveColor(this.confirmationBoxRemoveOkButton, "background-color", jsonItemsPage.colorCodeRgb.confirmationBoxRemoveOkButtonEnabled, jsonItemsPage.colorCodeRgba.confirmationBoxRemoveOkButtonEnabled);
    //     common.clearTextFieldAndInputText(this.confirmationBoxTextbox, jsonItemsPage.confirmationBox.removeTextCapLetter);
    //     common.retrieveColor(this.confirmationBoxRemoveOkButton, "background-color", jsonItemsPage.colorCodeRgb.confirmationBoxRemoveOkButtonEnabled, jsonItemsPage.colorCodeRgba.confirmationBoxRemoveOkButtonEnabled);
    //     }).then(()=>{
    //         this.confirmationBoxRemoveOkButton.click();
    //     })
    // }

    //Method to make sure that cost center field does not allow duplicate values
    ensureCCFieldDoesNotAllowDuplicateValues(ele, duplicateValue): void {
        ele.sendKeys(duplicateValue);
        ele.sendKeys(protractor.Key.ENTER).then(() => {
            common.borderBottomRed(this.borderBottomCCChip);
            expect(this.costCenterErrorMsg.getText()).toContain(jsonCostLibraryCreationWizard.errorString.duplicationErrorCC);
        })
    }

    //Method to delete the last available cost center chip and enabling the multi pricing toggle in settings panel
    verifyTheDeletionAndAdditionOfLastCCChipFromSettingsPanel(): void {
        this.chipRemoveIcon.get(1).click();
        expect(this.confirmationBox.isDisplayed()).toBeTruthy();
        common.clearTextFieldAndInputText(this.confirmationBoxTextbox, jsonItemsPage.confirmationBox.removeTextLowerCase);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
        browser.sleep(3000);
        this.settingsPanelMultiPricingToggle.click().then(() => {
            expect(this.confirmationBox.isDisplayed()).toBeTruthy();
        })
        common.clearTextFieldAndInputText(this.confirmationBoxTextbox, jsonCostLibraryCreationWizard.textInput.ccValidInput1);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    }

    //Method to delete cost center chip from settings panel
    verifyTheDeletionOfCcChipFromSettingsPanel(expectedText): void {
        this.costCenterAddIcon.click();
        browser.driver.switchTo().activeElement().sendKeys(expectedText);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
        this.chipRemoveIcon.get(1).click();
        common.clearTextFieldAndInputText(this.confirmationBoxTextbox, jsonItemsPage.confirmationBox.removeTextLowerCase);
    }

    // //Method to delete and add wbs chip in settings panel
    // verifyTheDeletionAndAdditionOfWbsChipFromSettingsPanel(): void {
    //     this.chipRemoveIcon.get(0).click();
    //     expect(this.confirmationBox.isDisplayed()).toBeTruthy();
    //     common.clearTextFieldAndInputText(this.confirmationBoxTextbox, jsonItemsPage.confirmationBox.removeTextLowerCase);
    //     browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    //     this.wbsAddIcon.click();
    //     common.clearTextFieldAndInputText(this.confirmationBoxTextbox, jsonCostLibraryCreationWizard.textInput.ccValidInput1);
    // }

    //Method to verify that change in status of CL from settings panel is reflected on the tile in libraries page
    verifyChangeinCostLibraryStatusisReflectedinItemsPage(expectedText, colorCode): void {
        this.costLibrariesBreadcrumb.click();
        const title = MyGlobals.editedCLName;
        browser.sleep(3000);
        const statusIcon = element(by.xpath("//div/span[contains(text(), '" + title + "')]//parent::div//parent::div//parent::div//parent::div/div/div/i"));
        const clHatIcon = element(by.xpath("//div/span[contains(text(), '" + title + "')]/ancestor::div[@id='cost-library-tile-view-card']/div/i"));
        const clEnableStatus = element(by.xpath("//div/span[contains(text(), '" + title + "')]/ancestor::div[@id='cost-library-tile-view-card']/div/div/div"));
        expect(statusIcon.getAttribute("id")).toBe(expectedText);
        expect(clEnableStatus.getCssValue("border-top")).toBe(colorCode);
        clHatIcon.click();
    }

    //Method to verify cost field placeholders when there are no cost centers assigned
    verifyCostFieldPlaceholdersWhenThereAreUnassignedCostCenters(): void {
        this.costCenterChips.get(0).click();
        this.costCenterChips.get(1).click();
        this.costCenterChips.get(2).click();
        this.costCenterChips.get(3).click();
        this.costCenterChips.get(4).click();
        browser.sleep(2000);
        expect(this.costFieldPlaceholder1.getText()).toBe(jsonItemsPage.expectedText.costFieldPlaceholder1Assigned);
        expect(this.costFieldPlaceholder2.getText()).toBe(jsonItemsPage.expectedText.costFieldPlaceholder2Assigned);
    }

    //Method to verify cost type tab gets updated with the cost centers / cost category combination
    verifyUpdationOfCostTypeTabWithCostCentersAndCostCategoryCombination(): void {
        this.costCenterChips.get(0).click();
        this.costCenterChips.get(1).click();
        this.costCenterChips.get(2).click();
        this.costCenterChips.get(3).click();
        this.costCenterChips.get(4).click();
        browser.sleep(2000);
        this.cCDropdownListItem.first().getText().then((costLabel) => {
            MyGlobals.costRowFieldLabel = costLabel;
            common.mouseMove(this.costTypeRowLabel.get(0));
            expect(this.costTypeRowLabel.get(0).getText()).toContain(MyGlobals.costRowFieldLabel);
        })
    }


    //Method to retrieve cost center chip list in chip container
    async retrieveCCChipListFromChipContainer(): Promise<any> {
        const arr = [];
        await this.costCenterChips.each((item) => {
            //common.mouseMove(item);
            item.getAttribute("title").then((txt) => {
                arr.push(txt);
                MyGlobals.cCenterChipList = arr;
            })
        })
        return MyGlobals.cCenterChipList;
    }

    //Method to retrieve WBS chip list in chip container
    async retrieveWbsChipListFromChipContainer(): Promise<any> {
        const arr = [];
        await this.wbsChips.each((item) => {
            //common.mouseMove(item);
            item.getAttribute("title").then((txt) => {
                arr.push(txt);
                MyGlobals.wbsChipList = arr;
            })
        })
        return MyGlobals.wbsChipList;
    }

    //Method to retrieve cost center chip list from settings panel
    async retrieveCCChipListFromSettingsPanel(): Promise<any> {
        const arr = [];
        await this.settingsPanelcostCenterChip.each((item) => {
            //common.mouseMove(item);
            item.getText().then((txt) => {
                arr.push(txt);
                MyGlobals.panelcCenterChipList = arr;
            })
        })
        return MyGlobals.panelcCenterChipList;
    }


    //Method to retrieve cost center chip list from settings panel
    async retrieveWbsChipListFromSettingsPanel(): Promise<any> {
        const arr = [];
        await this.settingsPanelWBSChip.each((item) => {
            item.getText().then((txt) => {
                arr.push(txt);
                MyGlobals.panelWbsChipList = arr;
            })
        })
        return MyGlobals.panelWbsChipList;
    }
}