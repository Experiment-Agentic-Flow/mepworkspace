import { element, by, browser, protractor } from "protractor";
import { MyGlobals } from "../../../../apps/twineui-e2e/globals";
import { Common } from "../utils/common.util";
import { BrowserWaitHelper } from "../utils/browserWaitHelper.util";
import { Libraries } from "./librariesPage";
import { SystemLevelTables } from "./systemLevelTable";
import { WBSCreationWizard } from "./wbsCreationWizardPage";
import { NavigationHelper } from "../utils/navigationHelper.util";

const common = new Common();
const browserWaitHelper = new BrowserWaitHelper();
const libraries = new Libraries();
const systemLevelTables = new SystemLevelTables();
const wbsCreationWizard = new WBSCreationWizard();
const navigationHelper = new NavigationHelper();

const jsonCostLibraryCreationWizard = require('../testData/costLibraryCreationWizardData.json')
const jsonCommon = require('../testData/commonData.json')
const jsonCostLibrarySectionData = require('../testData/costLibrarySectionData.json');

const newCLName1 = common.fnRandomChar();
const newCLName2 = common.fnRandomChar();
const newCLName3 = common.fnRandomChar();
const newCLName4 = common.fnRandomChar();

export class CostLibraryCreationWizard {
    wizard1Header = element(by.id("wizard1-title"));
    wizard2Header = element(by.id("wizard2-title"));
    nextButton = element(by.css("button[id='nextButton']"))
    nextButtonText = element(by.css("button[id='nextButton'] span"))
    wbsFieldLabel = element(by.id("cl-wizard-wbs-title"));
    wbschips = element.all(by.css("div[id='cl-wizard-wbs-list'] chip div[class='chip centerVertical d-flex flex-row bd-highlight noSelect']"));
    wbsChipText = element.all(by.css("div[id='cl-wizard-wbs-list'] chip div[class='chip centerVertical d-flex flex-row bd-highlight noSelect'] div[class='chip-text useEllipses']"));
    escIcon = element(by.css("i[class='ticons ticons-content_close close-button']"));
    escText = element(by.css("div[class='esc-text'][id='esc-text']"));
    toggleButton = element(by.css("div[id='cost-center-toggle-button'] div i"));
    multiPricingTitle = element(by.id("multi-pricing-title"));
    multiPricingHintText = element(by.id("enable-multi-pricing"));
    costCenterFieldLabel = element(by.id("cl-wizard-costcenter-label"));
    costCenterTextInput = element(by.id("cl-wizard-costcenter-input"));
    costCenterErrorMsg = element(by.id("cl-wizard-costcenterError"));
    borderBottomCC = element(by.id("cl-wizard-costcenter"));
    addNewCCtext = element(by.id("add-new-cost-center-text"));
    costCenterChips = element.all(by.css("div[class='text-input-div-border w-100 main-scrollbar'] chip div[class='chip centerVertical d-flex flex-row bd-highlight noSelect']"));
    costCenterChipTexts = element.all(by.css("div[class='text-input-div-border w-100 main-scrollbar'] chip div[class='chip centerVertical d-flex flex-row bd-highlight noSelect'] div[class='chip-text useEllipses']"));
    removeIcon = element.all(by.css("div[class='chip centerVertical d-flex flex-row bd-highlight noSelect'] div:nth-child(3) mat-icon"));
    costCenterInEditState = element(by.css("text-input[class='chip-edtor']"));
    ccEditBar = element(by.css("div[class='text-input-div-medium text-input-div-flat-border'][id*='editorBar']"));
    ccEditBarErrMsg = element(by.css("div[class='field-error-message'][id*='editorError']"));
    clNameFieldLabel = element(by.id("nameLabel"));
    clNameInputText = element(by.id("name"));
    formViewRadioButton = element(by.css("div[id='form-view-radio-button'] span mat-icon"));
    gridViewRadioButton = element(by.css("div[id='grid-view-radio-button'] span mat-icon"));
    previousButton = element(by.id("previousButton"));
    previousButtonText = element(by.css("button[id='previousButton'] span"))
    createButton = element(by.id("createButton"));
    createButtonText = element(by.css("button[id='createButton'] span"))
    clNameBorderBottom = element(by.id("nameBar"));
    clNameErrorMsg = element(by.id("nameError"));

    //Method to retrive list of WBS chips
    async retrieveListOfWBSChips(): Promise<any> {
        const arr = [];
        await this.wbschips.each((chip) => {
            common.mouseMove(chip);
            chip.getText().then((wbs) => {
                const wbsUppercase = wbs.toUpperCase();
                arr.push(wbsUppercase);
                MyGlobals.wbsChipsList = arr.sort();
            })
        })
        return MyGlobals.wbsChipsList;
    }

    //Method to verify that the list of WBS chips displayed in the wbs bounding box matches the available WBS tables listed under system level table section
    async compareWBSChipListWithAvailableWBSTables(): Promise<void> {
        await this.retrieveListOfWBSChips();
        expect(MyGlobals.wbsChipsList).toEqual(MyGlobals.availableWBSTablesList);
    }

    //Method to verify the UX of a WBS chip in selected/de-selected state
    verifyUXOfAChipInSelectedDeselectedState(chip, expectedBgColorRgb, expectedBgColorRgba, chipText, expectedColorRgb, expectedColorRgba): void {
        common.retrieveColor(chip, "background-color", expectedBgColorRgb, expectedBgColorRgba)
        common.retrieveColor(chipText, "color", expectedColorRgb, expectedColorRgba)
    }

    //Method to verify the UX of each and every chip in selected or de-selected state
    verifyUXOfEachAndEveryChip(chips, expectedBgColorRgb, expectedBgColorRgba): void {
        chips.each((chip) => {
            common.mouseMove(chip);
            common.retrieveColor(chip, "background-color", expectedBgColorRgb, expectedBgColorRgba)
        })
    }

    //Method to verify the UX of each and every chip text in selected or de-selected state
    verifyUXOfEachAndEveryChipText(chipTexts, expectedColorRgb, expectedColorRgba): void {
        chipTexts.each((chipText) => {
            common.mouseMove(chipText);
            common.retrieveColor(chipText, "color", expectedColorRgb, expectedColorRgba)
        })
    }

    //Method to verify the state(selected or de-selected) of all the WBS Chips populated in WBS bounding box
    verifyTheStateOfChips(chips, expectedBgColorRgb, expectedBgColorRgba, chipTexts, expectedColorRgb, expectedColorRgba): void {
        this.verifyUXOfEachAndEveryChip(chips, expectedBgColorRgb, expectedBgColorRgba);
        this.verifyUXOfEachAndEveryChipText(chipTexts, expectedColorRgb, expectedColorRgba)
    }

    //Method to select all the available WBS chips by clicking on each one of those
    eachAndEveryChipShouldBeClickable(chips, expectedBgColorRgb, expectedBgColorRgba, chipTexts, expectedColorRgb, expectedColorRgba): void {
        chips.each((chip) => {
            common.mouseMove(chip);
            chip.click().then(() => {
                common.retrieveColor(chip, "background-color", expectedBgColorRgb, expectedBgColorRgba);
            })
        }).then(() => {
            this.verifyUXOfEachAndEveryChipText(chipTexts, expectedColorRgb, expectedColorRgba)
        })
    }

    //Method to select all the available WBS chips using keyboard actions(ENTER, SPACE-BAR)
    selectEachAndEveryChipUsingKeyboardAction(chips, key, expectedBgColorRgb, expectedBgColorRgba, chipTexts, expectedColorRgb, expectedColorRgba): void {
        chips.each((chip) => {
            common.mouseMove(chip);
            chip.sendKeys(key).then(() => {
                common.retrieveColor(chip, "background-color", expectedBgColorRgb, expectedBgColorRgba);
            })
        }).then(() => {
            this.verifyUXOfEachAndEveryChipText(chipTexts, expectedColorRgb, expectedColorRgba)
        })
    }

    //Method to add new cost center chip
    addNewCostCenterChip(newCostCenter): void {
        this.costCenterTextInput.sendKeys(newCostCenter);
        this.addNewCCtext.click();
        this.verifyPresenceOfNewlyAddedCostCenterChip(newCostCenter);
        common.borderBottomBlue(this.borderBottomCC);
    }

    //Method to add multiple cost center chips one at a time
    addMultipleCostCenterChips(): void {
        this.addNewCostCenterChip(jsonCostLibraryCreationWizard.textInput.ccValidInput3);
        this.addNewCostCenterChip(jsonCostLibraryCreationWizard.textInput.ccValidInput4);
        // this.addNewCostCenterChip(jsonCostLibraryCreationWizard.textInput.ccValidInput5);
        // this.addNewCostCenterChip(jsonCostLibraryCreationWizard.textInput.ccValidInput6);
    }

    //Method to make sure that the duplicate cost center chip is added into the cost center bounding box and Duplicate cost center chip changes to display its error state
    ensureDuplicateCostCenterIsNotPopulatedAsACCChip(duplicateCCName): void {
        const title = duplicateCCName;
        const duplicateCostCenterChipTexts = element.all(by.css("div[class='chip centerVertical d-flex flex-row bd-highlight noSelect'][title='" + title + "']"));
        duplicateCostCenterChipTexts.count().then((count) => {
            expect(count).toBe(1);
        });
    }

    //Method to make sure that cost center field does not allow duplicate values
    ensureCCFieldDoesNotAllowDuplicateValues(ele, duplicateValue): void {
        ele.sendKeys(duplicateValue);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
        this.ensureDuplicateCostCenterIsNotPopulatedAsACCChip(duplicateValue);
        common.borderBottomRed(this.borderBottomCC);
        common.retrieveErrorString(this.costCenterErrorMsg, jsonCostLibraryCreationWizard.errorString.duplicationErrorCC);
    }

    //Method to retrieve cost center count before deletion of cost center
    async retrieveCostCenterCountBeforeAdditionDeletion(): Promise<number> {
        await common.retrieveCount(this.costCenterChips);
        MyGlobals.ccCountBeforeAdditionDeletion = MyGlobals.retrievedCount;
        console.log(MyGlobals.ccCountBeforeAdditionDeletion);
        return MyGlobals.ccCountBeforeAdditionDeletion;
    }

    //Method to retrieve cost center count after deletion of cost center
    async retrieveCostCenterCountAfterAdditionDeletion(): Promise<number> {
        await common.retrieveCount(this.costCenterChips);
        MyGlobals.ccCountAfterAdditionDeletion = MyGlobals.retrievedCount;
        console.log(MyGlobals.ccCountAfterAdditionDeletion);
        return MyGlobals.ccCountAfterAdditionDeletion;
    }

    //Method to remove a cost center
    removeACostCenter(costCenterToBeRemoved: string): void {
        const title = costCenterToBeRemoved;
        const removeIconCostCenter = element(by.css("div[class='chip centerVertical d-flex flex-row bd-highlight noSelect'][title='" + title + "'] div:nth-child(3) mat-icon"));
        common.clickOnElement(removeIconCostCenter);
    }

    //Method to remove a cost center chip using keyboard action
    removeCostCenterUsingKeyboardAction(key): void {
        this.costCenterChips.first().sendKeys(protractor.Key.TAB);
        browser.driver.switchTo().activeElement().sendKeys(key);
    }

    //Method to make sure that cost center field doesn't allow more than 30 characters
    ensureCCFieldAllowsOnly30Characters(thirtyOneCharCostCenter): void {
        const title = thirtyOneCharCostCenter;
        const costCenterWith31CharacterInput = element(by.css("div[class='chip centerVertical d-flex flex-row bd-highlight noSelect'][title='" + title + "']"))
        expect(costCenterWith31CharacterInput.isPresent()).toBeFalsy();
    }

    //Method to make sure that changes made to a respective cost center chip is saved after hitting enter
    ensureChangesAreSavedToCostCenterChip(editedCCChipContent): void {
        const title = editedCCChipContent;
        const editedCCChip = element(by.css("div[class='chip centerVertical d-flex flex-row bd-highlight noSelect'][title='" + title + "']"))
        expect(editedCCChip.isPresent()).toBeTruthy();
    }

    //Method to make sure that duplicate cost centers are not allowed upon editing a cost center chip
    ensureDuplicateCCIsNotAllowedUponEditing(duplicateName): void {
        browser.actions().doubleClick(this.costCenterChips.last()).perform();
        expect(this.costCenterInEditState.isDisplayed()).toBeTruthy();
        browser.sleep(2000)
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.CONTROL, "a", protractor.Key.BACK_SPACE);
        browser.driver.switchTo().activeElement().sendKeys(duplicateName);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
        // this.makeSureDuplicateCostCenterChipDisplaysErrorState(jsonCostLibraryCreationWizard.textInput.editedCC);
        common.borderBottomRed(this.ccEditBar);
        common.retrieveErrorString(this.costCenterErrorMsg, jsonCostLibraryCreationWizard.errorString.duplicationErrorCC);
        expect(this.createButton.isEnabled()).toBeFalsy();
    }

    //Method to make sure that cost center chip throws error message on entering 31st character while editing an existing chip
    ensureCCAcceptsOnly30CharacUponEditing(): void {
        browser.actions().doubleClick(this.costCenterChips.last()).perform();
        expect(this.costCenterInEditState.isDisplayed()).toBeTruthy();
        browser.sleep(2000)
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.CONTROL, "a", protractor.Key.BACK_SPACE);
        browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textBoxInput.input31Characters);
        common.borderBottomRed(this.ccEditBar);
        browserWaitHelper.waitForTextToBePresentInElement(this.costCenterErrorMsg, jsonCostLibraryCreationWizard.errorString.maxLength);
        // expect(this.nextButton.isEnabled()).toBeFalsy();
        expect(this.createButton.isEnabled()).toBeFalsy();
    }

    //Method to click on next button
    clickOnNextButton(): void {
        this.nextButtonText.getText().then((text) => {
            expect(text).toBe(jsonCommon.buttonText.next);
        }).then(() => {
            common.clickOnElement(this.nextButton);
        })
    }

    //Method to click on previous button
    clickOnPreviousButton(): void {
        this.previousButtonText.getText().then((text) => {
            expect(text).toBe(jsonCommon.buttonText.previous);
        }).then(() => {
            common.clickOnElement(this.previousButton);
        })
    }

    //Method to verify that work in grid view is selected
    verifyGridViewIsSelected(): void {
        expect(this.gridViewRadioButton.getAttribute("svgicon")).toBe(jsonCostLibraryCreationWizard.radioButtonAttributeValue.selected);
        expect(this.formViewRadioButton.getAttribute("svgicon")).toBe(jsonCostLibraryCreationWizard.radioButtonAttributeValue.deselected);
    }

    //Method to verify that work in form view is selected
    verifyFormViewIsSelected(): void {
        expect(this.formViewRadioButton.getAttribute("svgicon")).toBe(jsonCostLibraryCreationWizard.radioButtonAttributeValue.selected);
        expect(this.gridViewRadioButton.getAttribute("svgicon")).toBe(jsonCostLibraryCreationWizard.radioButtonAttributeValue.deselected);
    }

    //Method to verify that the user is able to select Form/Grid view using keyboard action
    selectFormOrGridUsingKeyboardAction(previousFocusableElement, key): void {
        previousFocusableElement.sendKeys(protractor.Key.TAB);
        browser.driver.switchTo().activeElement().sendKeys(key);
        expect(this.gridViewRadioButton.getAttribute("svgicon")).toBe(jsonCostLibraryCreationWizard.radioButtonAttributeValue.selected);
        expect(this.formViewRadioButton.getAttribute("svgicon")).toBe(jsonCostLibraryCreationWizard.radioButtonAttributeValue.deselected);
    }

    //Method to click on create button
    clickOnCreateButton(): void {
        this.createButtonText.getText().then((text) => {
            expect(text).toBe(jsonCommon.buttonText.create);
        }).then(() => {
            common.clickOnElement(this.createButton);
        })
    }

    // Method to name multiple cost libraries with dynamic names during creation
    async enterDynamicValueIntoCostLibraryNameTextBox(): Promise<any> {
        common.clearTextUsingBackspace(this.clNameInputText, 20);
        browser.driver.switchTo().activeElement().sendKeys(common.fnRandomChar());
        await this.clNameInputText.getAttribute("ng-reflect-model").then((retrievedCLName) => {
            if (retrievedCLName === MyGlobals.costLibrariesList[0] && MyGlobals.costLibrariesList[1] === undefined) {
                common.clearTextFieldAndInputText(this.clNameInputText, common.fnRandomChar());
                MyGlobals.costLibrariesList.push(retrievedCLName)
            }
            else if (retrievedCLName === MyGlobals.costLibrariesList[0] && MyGlobals.costLibrariesList[2] === undefined) {
                common.clearTextFieldAndInputText(this.clNameInputText, common.fnRandomChar());
                this.clNameInputText.getAttribute("ng-reflect-model").then((changedName) => {
                    MyGlobals.costLibrariesList.push(changedName);
                })
            }
            else if (retrievedCLName === MyGlobals.costLibrariesList[0] && MyGlobals.costLibrariesList[3] === undefined) {
                common.clearTextFieldAndInputText(this.clNameInputText, common.fnRandomChar());
                this.clNameInputText.getAttribute("ng-reflect-model").then((changedName) => {
                    MyGlobals.costLibrariesList.push(changedName);
                })
            }
            else {
                MyGlobals.costLibrariesList.push(retrievedCLName)
            }
        })
        return MyGlobals.costLibrariesList;
    }

    //Method to create new cost library
    createNewCostLibraryWithDynamicCLName(): void {
        // libraries.newLibraryButton.sendKeys(protractor.Key.ENTER, protractor.Key.DOWN, protractor.Key.DOWN, protractor.Key.ENTER);
        libraries.addCostLibraryButton.click();
        browserWaitHelper.waitForTextToBePresentInElement(this.wizard1Header, jsonCostLibraryCreationWizard.titles.page1Title);
        // this.nextButton.click().then(() => {
        this.enterDynamicValueIntoCostLibraryNameTextBox();
        // }).then(() => {
        this.createButton.click();
        // })
    }

    //Method to create new cost library with WBS and cost centers
    createNewCostLibraryWithWBSandCCChips(): void {
        // libraries.newLibraryButton.sendKeys(protractor.Key.ENTER, protractor.Key.DOWN, protractor.Key.DOWN, protractor.Key.ENTER).then(() => {
        libraries.addCostLibraryButton.click().then(() => {
            browserWaitHelper.waitForTextToBePresentInElement(this.wizard1Header, jsonCostLibraryCreationWizard.titles.page1Title);
            this.enterDynamicValueIntoCostLibraryNameTextBox();
            common.clickOnElement(this.wbschips.get(0));
            common.clickOnElement(this.toggleButton);
            this.addNewCostCenterChip(jsonCostLibraryCreationWizard.textInput.ccValidInput1);
            // common.mouseMove(this.nextButton);
            // browserWaitHelper.waitForElementToBeClickable(this.nextButton);
            // this.nextButton.click();
            // browserWaitHelper.waitForTextToBePresentInElement(this.clNameFieldLabel, jsonCostLibraryCreationWizard.fieldLabels.clName);
            // this.enterDynamicValueIntoCostLibraryNameTextBox();
            this.createButton.click();
        })
    }

    //Method to make sure that leading and trailing spaces are trimmed for each and evry cost center chip
    ensureLeadingAndTrailingSpacesAreTrimmedForEachAndEveryCCChip(inputWithLeadingTrailingSpace, singleCharInput): void {
        this.costCenterTextInput.sendKeys(inputWithLeadingTrailingSpace);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
        this.ensureLeadingAndTrailingSpacesAreTrimmed(singleCharInput);
        this.costCenterTextInput.sendKeys(protractor.Key.BACK_SPACE);
    }

    //Method to ensure that leading and trailing spaces are trimmed in cost center field
    ensureLeadingAndTrailingSpacesAreTrimmed(singleCharInput): void {
        const title = singleCharInput
        const costCenter = element(by.css("div[class='text-input-div-border w-100 main-scrollbar'] chip div[class='chip centerVertical d-flex flex-row bd-highlight noSelect'][title='" + title + "']"));
        expect(costCenter.isPresent()).toBeTruthy().then(() => {
            this.crossVerifyLeadingAndTrailingSpacesAreTrimmed(singleCharInput);
        })
    }

    //Method to cross check that the leading and trailing spaces are trimmed
    crossVerifyLeadingAndTrailingSpacesAreTrimmed(singleCharInput): void {
        this.createButton.sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
        browser.driver.switchTo().activeElement().sendKeys(singleCharInput);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
        common.borderBottomRed(this.borderBottomCC);
        browserWaitHelper.waitForTextToBePresentInElement(this.costCenterErrorMsg, jsonCostLibraryCreationWizard.errorString.duplicationErrorCC);
        // expect(this.nextButton.isEnabled()).toBeFalsy();
        expect(this.createButton.isEnabled()).toBeFalsy();
    }

    //Method to make sure that leading and trailing spaces are trimmed upon editing a cost center chip
    ensureLeadingAndTrailingSpacesAreTrimmedUponEditingCCChip(inputWithLeadingTrailingSpace, singleCharInput): void {
        browser.actions().doubleClick(this.costCenterChips.first()).perform();
        browser.sleep(2000)
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.CONTROL, "a", protractor.Key.BACK_SPACE);
        browser.driver.switchTo().activeElement().sendKeys(inputWithLeadingTrailingSpace);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        this.ensureLeadingAndTrailingSpacesAreTrimmed(singleCharInput);
        this.costCenterTextInput.sendKeys(protractor.Key.BACK_SPACE);
    }

    //Method to ensure the presence of newly added cost center chip
    verifyPresenceOfNewlyAddedCostCenterChip(newCostCenter): void {
        const title = newCostCenter;
        const costCenter = element(by.css("div[class='text-input-div-border w-100 main-scrollbar'] chip div[class='chip centerVertical d-flex flex-row bd-highlight noSelect'][title='" + title + "']"));
        expect(costCenter.isPresent()).toBeTruthy();
        const removeIcon = element(by.css("div[class='text-input-div-border w-100 main-scrollbar'] chip div[class='chip centerVertical d-flex flex-row bd-highlight noSelect'][title='" + title + "'] div mat-icon"));
        expect(removeIcon.isPresent()).toBeTruthy();
    }

    //Method to make sure that the cost center accepts both alphanumeric and special characters upon editing
    ensureCCAcceptsBothAlphanumericSpecialCharsUponEditing(inputText): void {
        browser.actions().doubleClick(this.costCenterChips.first()).perform();
        browser.sleep(5000);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.CONTROL, "a", protractor.Key.BACK_SPACE);
        browser.driver.switchTo().activeElement().sendKeys(inputText, protractor.Key.ENTER);
        expect(this.costCenterChipTexts.first().getText()).toBe(inputText);
    }

    // Prerequisite to test cost library creation wizard
    prerequisite(): void {
        libraries.deleteExistingCostLibraries();
        common.pageScrollBottom();
        systemLevelTables.expandCollapseIcon.get(1).click().then(() => {
            systemLevelTables.deleteExistingWbs();
            wbsCreationWizard.createMultipleWBSTables();
            navigationHelper.navigateToCostLibrariesPage();
            common.pageScrollBottom();
            systemLevelTables.turnOnMultipleWBSTables();
        })
    }
}