import { element, by, browser, protractor } from "protractor";
import { Common } from "../utils/common.util";
import { Libraries } from "../pageObjects/librariesPage";
import { BrowserWaitHelper } from "../utils/browserWaitHelper.util";
import { MyGlobals } from '../../../twineui-e2e/globals';
import { CostLibraryCreationWizard } from "../pageObjects/costLibraryCreationWizard";

const common = new Common();
const jsonItemsAssemblies = require('../testData/itemsAssembliesData.json');
const jsonItemsPage = require('../testData/itemsAssembliesData.json');
const jsonCommon = require('../testData/commonData.json')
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
    filterIcon = element(by.css("i[class='ticons ticons-filter']"));
    toolTipFilterIcon = element(by.id("filterButton"));
    addButton = element(by.css("primary-button[id='add-item']"));
    costCenterLabel = element(by.css("span[id='panelCostCenters-title']"));
    costCenterAddIcon = element(by.css("button[id='panelCostCentersAddButton']"));
    costCenterTextBox = element(by.id("panelCostCenters-editor"));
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
    costCategoryDropdown = element.all(by.css("div[id*='costTypes']"));
    cCDropdownListItem1 = element.all(by.css("span[id*=':costTypesSuggestions-checkbox-label']")).get(0);
    cCDropdownListItem1Dropbox = element.all(by.css("custom-checkbox[ng-reflect-id='item--costTypesSuggestions-che']")).get(0);
    cCDropdownListItem2 = element.all(by.css("span[id*=':costTypesSuggestions-checkbox-label']")).get(1);
    cCDropdownListItem3 = element.all(by.css("span[id*=':costTypesSuggestions-checkbox-label']")).get(2);
    costFieldPlaceholder1 = element.all(by.css("div[class='nocost-text']")).get(0);
    costFieldPlaceholder2 = element.all(by.css("div[class='nocost-text']")).get(1);
    costTypeRowLabel = element.all(by.css("span[id*=':COSTLABEL']"));
    costTabLayout = element.all(by.css("div[id*='-tab1content']"));
    itemRowExpandIcon = element.all(by.css("i[class='ticons ticons-chevron_down']"));
    itemRowCollapseIcon = element.all(by.css("i[class='ticons ticons-chevron_right']"));
    costTypeTab = element.all(by.css("div[id*='-tab1']"));
    itemsPageSnackbar = element(by.css("tr td[class='snacktext']"));
    snackBarUndo = element(by.css("#snackbar-btn-txt"));

    settingsPanel = element(by.id("panel"));
    toolTipSettingsPanelCloseIcon = element(by.id("close"));
    settingsPanelCloseIcon = element(by.css("i[class = 'ticons ticons-content_close twine-icon-button']"));
    settingsPanelEditIcon = element(by.css("div[id='edit-btn']"));
    settingsPanelCLNameField = element(by.css("input[id='name-']"));
    settingsPanelCLNameFieldBorderBottom = element(by.css("div[id='name-Bar']"));
    settingsPanelCLNameError = element(by.css("div[id='name-Error']"));
    settingsPanelLastModifiedText = element(by.css("div[id='attribute-Last Modified']"));
    settingsPanelLastModifiedDate = element(by.css("div[id='attribute-Last Modified-value']"));
    settingsPanelLastModifiedByText = element(by.css("div[id='attribute-Last Modified By']"));
    settingsPanelCreatedOnText = element(by.css("div[id='attribute-Created On']"));
    settingsPanelCLSharingHeader = element.all(by.css("h1[class='card-title']")).get(0);
    settingsPanelCLSharingToggle = element.all(by.css("div[class='custom-control custom-switch align-self-end']")).get(0);
    settingsPanelCLSharingToggleStatus = element(by.id("online-text"));
    settingsPanelCLSharingHintText = element.all(by.css("div[class='d-flex flex-row justify-content-between']")).get(0);
    settingsPanelManageWBSHeader = element.all(by.css("h1[class='card-title']")).get(1);
    settingsPanelManageWBSHintText = element(by.css("p[class='card-text']"));
    settingsPanelMultiPricingHeader = element.all(by.css("h1[class='card-title']")).get(2);
    settingsPanelMultiPricingToggle = element.all(by.css("div[class='custom-control custom-switch align-self-end']")).get(1);
    settingsPanelMultiPricingHintText = element.all(by.css("div[class='d-flex flex-row justify-content-between']")).get(1);
    settingsPanelcostCenterChip = element.all(by.css("chip-lite-delete[id*='-costCenter']"));
    settingsPanelWBSChip = element.all(by.css("chip-lite-delete[id*='-wbsType']"));
    settingsPanelChipIcon = element.all(by.id("chip-delete-icon"));
    itemCodeError = element(by.id("item--codeError"));
    expandCollapseIcon = element(by.css("i[class = 'ticons ticons-chevron_down']"));
    itemDescriptionInputText = element(by.css("input[id*=':description']"));
    costCategoryDropDown = element.all(by.css("bs-check-box-combo-box div[class='dropdown']"));
    // costCategoryDropDown = element.all(by.css("button[id='item::costTypesButton']"));
    costCategoryDropDownField = element.all(by.css("span[class='selected-text']"));
    costCategoryDropDownCheckBox = element.all(by.css("div[class='cb-div centerVertical'] span[class='checkmark']"));
    costCategoryDropDownList = element.all(by.css("a[class='dropdown-item dropdown-item-padding useEllipses centerVertical'] span[title]"));

    confirmationBox = element(by.id("dialog-bs-confirm"));
    confirmationBoxTitle = element(by.id("title-bs-confirm"));
    confirmationBoxTextboxLabel = element(by.id("label-bs-confirm"));
    confirmationBoxCancelButton = element(by.id("cancel-bs-confirmButton"));
    confirmationBoxRemoveOkButton = element(by.id("ok-bs-confirmButton"));
    confirmationBoxTextbox = element(by.id("logic-bs-confirm"));

    multiPricingDisableConfirmationBox = element(by.id("dialog-bs-simple"));
    multiPricingDisableConfirmationBoxTitle = element(by.id("title-bs-simple"));
    multiPricingDisableConfirmationBoxRemoveOkButton = element(by.id("ok-bs-simpleButton"));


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
        common.retrieveStringAndCompareItWithExpected(this.settingsPanelCLSharingHintText, jsonItemsPage.settingsPanel.costLibrarySharingPlaceholder);
        common.retrieveStringAndCompareItWithExpected(this.settingsPanelManageWBSHeader, jsonItemsPage.settingsPanel.manageWBSHeader);
        common.retrieveStringAndCompareItWithExpected(this.settingsPanelManageWBSHintText, jsonItemsPage.settingsPanel.manageWBSPlaceholder);
        common.mouseMove(this.settingsPanelMultiPricingHintText);
        common.retrieveStringAndCompareItWithExpected(this.settingsPanelMultiPricingHeader, jsonItemsPage.settingsPanel.multiDimesionalPricingHeader);
        common.retrieveStringAndCompareItWithExpected(this.settingsPanelMultiPricingHintText, jsonItemsPage.settingsPanel.multiDimesionalPricingPlaceholder);
    }

    //Method to verify the UI components of settings panel confirmation box
    verifyTheUIComponentsOfSettingsPanelConfirmationBox(ele1, ele2, ele3, ele4, ele5, expectedText1, expectedText2, expectedText3, expectedText4): void {
        common.retrieveStringAndCompareItWithExpected(ele1, expectedText1);
        common.retrieveStringAndCompareItWithExpected(ele2, expectedText2);
        expect(ele3.isDisplayed()).toBeTruthy();
        common.retrieveStringAndCompareItWithExpected(ele3, expectedText3);
        expect(ele4.isDisplayed()).toBeTruthy();
        expect(ele5.isDisplayed()).toBeTruthy();
        common.retrieveStringAndCompareItWithExpected(ele5, expectedText4);
    }

    //Method to check whether adding a new cost center from the items page reflects in settings panel
    verifyTheUpdationOfNewlyAddedccChipInSettingsPanel(): void {
        this.costCenterAddIcon.click();
        this.costCenterTextBox.sendKeys(jsonCostLibraryCreationWizard.textInput.ccValidInput4);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
        this.gearIcon.click();
        browserWaitHelper.waitForElement(this.settingsPanelcostCenterChip.get(1));
        common.mouseMove(this.settingsPanelcostCenterChip.get(1));
        common.retrieveElementAttributeValueAndCompareItWithExpected(this.settingsPanelcostCenterChip.get(1), 'ng-reflect-label', jsonCostLibraryCreationWizard.textInput.ccValidInput4);
    }

    //Method to verify whether user is be able to save the edited name of the cost library after hitting ENTER/TAB key
    verifyThatEditedCLNameIsSavedAfterRectifyingDuplicateError(): void {
        browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textBoxInput.singleChar);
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
        expect(this.costCenterErrorMsg.getText()).toBe(jsonCostLibraryCreationWizard.errorString.duplicationErrorCC);
        this.costCenterAddIcon.click().then(() => {
            this.retrieveCostCenterChipCountAfterAdditionDeletion();
        })
        expect(this.costCenterChips.count()).toEqual(MyGlobals.costCenterChipCountAfterAdditionDeletion);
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

    //Method to make sure cost tab gets updated when the user selects cost categories
    verifyTheUpdationOfCostTypeTab(cCdropdown, dropDownListItem, costTypeRowLabel): void {
        cCdropdown.click();
        dropDownListItem.click();
        dropDownListItem.getText().then((costLabel) => {
            MyGlobals.costRowFieldLabel = costLabel;
            this.costTabLayout.click();
            common.mouseMove(costTypeRowLabel);
            expect(costTypeRowLabel.getText()).toContain(MyGlobals.costRowFieldLabel);
        })
    }

    //Method to make sure that cost center field does not allow duplicate values
    ensureCCFieldDoesNotAllowDuplicateValues(ele, duplicateValue): void {
        ele.sendKeys(duplicateValue);
        ele.sendKeys(protractor.Key.ENTER).then(() => {
            common.borderBottomRed(this.borderBottomCCChip);
            expect(this.costCenterErrorMsg.getText()).toContain(jsonCostLibraryCreationWizard.errorString.duplicationErrorCC);
        })
    }

    //Method to verify that change in status of CL from settings panel is reflected on the tile in libraries page
    verifyChangeinCostLibraryStatusisReflectedinItemsPage(expectedText, colorCode): void {
        this.costLibrariesBreadcrumb.click();
        const title = MyGlobals.editedCLName;
        const statusIcon = element(by.xpath("//div/span[contains(text(), '" + title + "')]//parent::div//parent::div//parent::div//parent::div/div/div/i"));
        const clHatIcon = element(by.xpath("//div/span[contains(text(), '" + title + "')]/ancestor::div[@id='cost-library-tile-view-card']/div/i"));
        const clEnableStatus = element(by.xpath("//div/span[contains(text(), '" + title + "')]/ancestor::div[@id='cost-library-tile-view-card']/div/div/div"));
        browser.sleep(6000);
        expect(statusIcon.getAttribute("id")).toBe(expectedText);
        expect(clEnableStatus.getCssValue("border-top")).toBe(colorCode);
        clHatIcon.click();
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
}