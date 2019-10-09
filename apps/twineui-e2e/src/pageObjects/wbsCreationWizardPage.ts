import { element, by, browser, promise } from 'protractor';
import { protractor } from 'protractor/built/ptor';
import { Common } from '../utils/common.util';
import { MyGlobals } from '../../../../apps/twineui-e2e/globals';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.util';
import { SystemLevelTables } from './systemLevelTable';

const common = new Common();
const browserWaitHelper = new BrowserWaitHelper();
const myGlobals = new MyGlobals();
const systemLevelTables = new SystemLevelTables();

const jsonWBSCreationWizard = require('../testData/wbsCreationWizardData.json')
const firefoxSupport = require('../../../../node_modules/protractor-firefox-support/support.js')


export class WBSCreationWizard {
    wizard1Header = element(by.id("wizard1-title"));
    escIcon = element(by.css("i[class='ticons ticons-content_close close-button']"));
    stepIndicatorWizard1 = element(by.id("wizard1-step-indicator"));
    stepIndicatorCircleIcon = element.all(by.css("circle[fill]"));
    nextButton = element(by.css("button[id='nextButton']"));
    nextButtonText = element(by.css("button[id='nextButton'] span"));
    escText = element(by.id("esc-text"));
    createYourOwnText = element(by.id("create-wbs"));
    importExistingWBSTableText = element(by.id("existing-wbs"));
    createFromTemplateText = element(by.id("create-template"));
    createYourOwnRadioButton = element(by.css("i[class='ticons ticons-disabled flex-column']"));
    importExistingWBSTableRadioButton = element.all(by.css("i[class='ticons ticons-circle flex-column']")).get(1);
    createFromTemplateRadioButton = element.all(by.css("i[class='ticons ticons-circle flex-column']")).get(0);
    createYourOwnHintText = element(by.id("wbs-hierarchy"));
    importExistingWBSTableHintText = element(by.id("import-existing-wbs"));
    createFromTemplateHintText = element(by.id("wbs-template"));
    wizard2Header = element(by.id("wizard2-title"));
    stepIndicatorWizard2 = element(by.id("wizard2-step-indicator"));
    wbsNameFieldLabel = element(by.id("name-undefinedLabel"));
    wbsNameInputText = element(by.id("name"));
    createButton = element(by.id("createButton"));
    previousButton = element(by.id("previousButton"));
    wbsNameBorderBottom = element(by.id("name-undefinedBar"));
    wbsNameErrorMsg = element(by.css("div[class='field-error-message'][id='name-undefinedError']"));
    wbsHierarchyFieldLabel = element(by.id("wbs-hierarchy-field-label"));
    wbsHierarchyHintText = element(by.id("wbs-hierarchy"));
    wbsHierarchyInput = element(by.css("input[id='wbs-hierarchy-input']"));
    wbsHierarchyInputBar = element(by.id("wbs-hierarchy-inputBar"));
    wbsHierarchyInputError = element(by.id("wbs-hierarchy-inputError"));
    hierarchyLevelTextBoxes = element.all(by.css("input[placeholder*='Hierarchy Level']"));
    minusSpinner = element(by.className("ticons ticons-subtract plus-minus-icon"));
    plusSpinner = element(by.className("ticons ticons-add plus-minus-icon"));
    wbsNameBreadcrumb = element(by.id("bcrumb1"));
    breadcrumb = element(by.id("bcrumb0"));
    settingsIcon = element(by.id("wbs-settings"));
    settingsPanel = element(by.id("panel"));
    wbsStatusButton = element(by.css("div[class='custom-control custom-switch align-self-end']"));
    wbsStatus = element(by.css("input[id='toggleOnlineSwitch']"));
    wbsStatusText = element(by.id("online-text"));

    //Method to retrieve list of hierarchy level textboxes
    async retrieveListOfHierarchyLevelTextboxes(): Promise<any> {
        await this.hierarchyLevelTextBoxes.each((item) => {
            browser.executeScript('var len = document.getElementsByTagName("input").length-1; var ele = document.getElementsByTagName("input")[len]; ele.scrollIntoView();');
            item.getAttribute('ng-reflect-model').then((levelName) => {
                myGlobals.retrievedWBSLevelTextBoxNames.push(levelName);
                return myGlobals.retrievedWBSLevelTextBoxNames;
            })
        })
    }

    //Method to increment/decrement WBS hierarchy levels by clicking on respective spinners
    incrementOrDecrementWBSHierarchyLevels(spinner): void {
        for (let i = 1; i <= 7; i++) {
            this.wbsHierarchyInput.getAttribute('ng-reflect-model').then((currentValue) => {
                const existingLevelsOfHierarchy = Number.parseInt(currentValue);
                console.log("existing:" + existingLevelsOfHierarchy);
                spinner.click().then(() => {
                    myGlobals.retrievedWBSLevelTextBoxNames = new Array();
                    this.retrieveListOfHierarchyLevelTextboxes().then(() => {
                        this.wbsHierarchyInput.getAttribute('ng-reflect-model').then((valueAfterClickingTheSpinner) => {
                            const levelsApplied = Number.parseInt(valueAfterClickingTheSpinner);
                            console.log("incremented:" + levelsApplied);
                            spinner.getAttribute('class').then((spinnerName) => {
                                if (existingLevelsOfHierarchy === 7 && spinnerName === 'ticons ticons-add plus-minus-icon') {
                                    common.borderBottomRed(this.wbsHierarchyInputBar);
                                    expect(this.wbsHierarchyInputError.getText()).toBe(jsonWBSCreationWizard.errorString.maxLevel);
                                    expect(this.createButton.isEnabled()).toBeFalsy();
                                    expect(levelsApplied).toEqual(existingLevelsOfHierarchy);
                                    expect(myGlobals.retrievedWBSLevelTextBoxNames).not.toContain("Level " + (existingLevelsOfHierarchy + 1))
                                    common.retrieveCount(this.hierarchyLevelTextBoxes).then(() => {
                                        console.log("retrievedCount:" + MyGlobals.retrievedCount)
                                        expect(MyGlobals.retrievedCount).toBe(levelsApplied);
                                    })
                                } else if (existingLevelsOfHierarchy === 1 && spinnerName === 'ticons ticons-subtract plus-minus-icon') {
                                    common.borderBottomBlue(this.wbsHierarchyInputBar);
                                    expect(levelsApplied).toEqual(existingLevelsOfHierarchy);
                                    expect(this.createButton.isEnabled()).toBeTruthy();
                                    const title = "Level " + levelsApplied;
                                    const newlyAddedHierarchyLevelTextBox = element(by.css("input[ng-reflect-model='" + title + "']"));
                                    expect(newlyAddedHierarchyLevelTextBox.isPresent()).toBeTruthy();
                                    common.retrieveCount(this.hierarchyLevelTextBoxes).then(() => {
                                        console.log("retrievedCount:" + MyGlobals.retrievedCount)
                                        expect(MyGlobals.retrievedCount).toBe(levelsApplied);
                                    })
                                } else {
                                    common.borderBottomBlue(this.wbsHierarchyInputBar);
                                    browserWaitHelper.waitForExpectedConditionsUsingOr(this.wbsHierarchyInput, existingLevelsOfHierarchy + 1, existingLevelsOfHierarchy - 1);
                                    if (spinnerName === 'ticons ticons-add plus-minus-icon') {
                                        console.log(myGlobals.retrievedWBSLevelTextBoxNames);
                                        expect(myGlobals.retrievedWBSLevelTextBoxNames).toContain("Level " + levelsApplied)
                                    } else {
                                        console.log(myGlobals.retrievedWBSLevelTextBoxNames);
                                        expect(myGlobals.retrievedWBSLevelTextBoxNames).not.toContain("Level " + existingLevelsOfHierarchy)
                                    }
                                    expect(this.createButton.isEnabled()).toBeTruthy();
                                    common.retrieveCount(this.hierarchyLevelTextBoxes).then(() => {
                                        console.log("retrievedCount:" + MyGlobals.retrievedCount)
                                        expect(MyGlobals.retrievedCount).toBe(levelsApplied);
                                    })
                                }
                            })
                        })
                    })
                })
            }).then(() => {
                browser.sleep(1000)
                browser.executeScript('var ele = document.getElementsByTagName("input")[2]; ele.scrollIntoView();');
            })
        }
    }

    //Method to increment/decrement WBS hierarchy levels through keyboard actions
    incrementOrDecrementWBSHierarchyLevelsThroughKeyboard(previousFocusableElement, key, spinner): void {
        for (let i = 1; i <= 7; i++) {
            this.wbsHierarchyInput.getAttribute('ng-reflect-model').then((currentValue) => {
                const existingLevelsOfHierarchy = Number.parseInt(currentValue);
                console.log("existing:" + existingLevelsOfHierarchy);
                previousFocusableElement.sendKeys(protractor.Key.TAB);
                browser.driver.switchTo().activeElement().sendKeys(key).then(() => {
                    myGlobals.retrievedWBSLevelTextBoxNames = new Array();
                    this.retrieveListOfHierarchyLevelTextboxes().then(() => {
                        this.wbsHierarchyInput.getAttribute('ng-reflect-model').then((valueAfterClickingTheSpinner) => {
                            const levelsApplied = Number.parseInt(valueAfterClickingTheSpinner);
                            console.log("incremented:" + levelsApplied);
                            spinner.getAttribute('class').then((spinnerName) => {
                                if (existingLevelsOfHierarchy === 7 && spinnerName === 'ticons ticons-add plus-minus-icon') {
                                    common.borderBottomRed(this.wbsHierarchyInputBar);
                                    expect(this.wbsHierarchyInputError.getText()).toBe(jsonWBSCreationWizard.errorString.maxLevel);
                                    expect(this.createButton.isEnabled()).toBeFalsy();
                                    expect(levelsApplied).toEqual(existingLevelsOfHierarchy);
                                    expect(myGlobals.retrievedWBSLevelTextBoxNames).not.toContain("Level " + (existingLevelsOfHierarchy + 1))
                                    common.retrieveCount(this.hierarchyLevelTextBoxes).then(() => {
                                        console.log("retrievedCount:" + MyGlobals.retrievedCount)
                                        expect(MyGlobals.retrievedCount).toBe(levelsApplied);
                                    })
                                } else if (existingLevelsOfHierarchy === 1 && spinnerName === 'ticons ticons-subtract plus-minus-icon') {
                                    common.borderBottomBlue(this.wbsHierarchyInputBar);
                                    expect(levelsApplied).toEqual(existingLevelsOfHierarchy);
                                    const title = "Level " + levelsApplied;
                                    const newlyAddedHierarchyLevelTextBox = element(by.css("input[ng-reflect-model='" + title + "']"));
                                    expect(newlyAddedHierarchyLevelTextBox.isPresent()).toBeTruthy();
                                    expect(this.createButton.isEnabled()).toBeTruthy();
                                    common.retrieveCount(this.hierarchyLevelTextBoxes).then(() => {
                                        console.log("retrievedCount:" + MyGlobals.retrievedCount)
                                        expect(MyGlobals.retrievedCount).toBe(levelsApplied);
                                    })
                                } else {
                                    common.borderBottomBlue(this.wbsHierarchyInputBar);
                                    browserWaitHelper.waitForExpectedConditionsUsingOr(this.wbsHierarchyInput, existingLevelsOfHierarchy + 1, existingLevelsOfHierarchy - 1);
                                    if (spinnerName === 'ticons ticons-add plus-minus-icon') {
                                        console.log(myGlobals.retrievedWBSLevelTextBoxNames);
                                        expect(myGlobals.retrievedWBSLevelTextBoxNames).toContain("Level " + levelsApplied)
                                    } else {
                                        console.log(myGlobals.retrievedWBSLevelTextBoxNames);
                                        expect(myGlobals.retrievedWBSLevelTextBoxNames).not.toContain("Level " + existingLevelsOfHierarchy)
                                    }
                                    expect(this.createButton.isEnabled()).toBeTruthy();
                                    common.retrieveCount(this.hierarchyLevelTextBoxes).then(() => {
                                        console.log("retrievedCount:" + MyGlobals.retrievedCount)
                                        expect(MyGlobals.retrievedCount).toBe(levelsApplied);
                                    })
                                }
                            })
                        })
                    })
                })
            }).then(() => {
                browser.sleep(1000)
                browser.executeScript('var ele = document.getElementsByTagName("input")[2]; ele.scrollIntoView();');
            })
        }
    }


    //Method to manually edit the WBS hierarchy level count
    editWBSHierarchyLevels(newValue): void {
        this.wbsHierarchyInput.getAttribute('ng-reflect-model').then((currentValue) => {
            const existingLevelsOfHierarchy = Number.parseInt(currentValue);
            common.borderBottomBlue(this.wbsHierarchyInputBar);
            browser.driver.switchTo().activeElement().clear();
            this.wbsHierarchyInput.sendKeys(newValue).then(() => {
                if (newValue > 7) {
                    common.borderBottomRed(this.wbsHierarchyInputBar);
                    expect(this.wbsHierarchyInputError.getText()).toBe(jsonWBSCreationWizard.errorString.maxLevel);
                    expect(this.createButton.isEnabled()).toBeFalsy();
                    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB).then(() => {
                        this.wbsHierarchyInput.getAttribute('ng-reflect-model').then((enteredValue) => {
                            const levelsApplied = Number.parseInt(enteredValue);
                            common.borderBottomBlue(this.wbsHierarchyInputBar);
                            expect(levelsApplied).toEqual(existingLevelsOfHierarchy);
                            expect(this.createButton.isEnabled()).toBeTruthy();
                            common.retrieveCount(this.hierarchyLevelTextBoxes).then(() => {
                                expect(MyGlobals.retrievedCount).toBe(levelsApplied);
                            })
                        })
                    })
                } else if (newValue === 0) {
                    common.borderBottomBlue(this.wbsHierarchyInputBar);
                    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER).then(() => {
                        this.wbsHierarchyInput.getAttribute('ng-reflect-model').then((enteredValue) => {
                            const levelsApplied = Number.parseInt(enteredValue);
                            expect(levelsApplied).toEqual(1);
                            expect(this.createButton.isEnabled()).toBeTruthy();
                            common.retrieveCount(this.hierarchyLevelTextBoxes).then(() => {
                                expect(MyGlobals.retrievedCount).toBe(levelsApplied);
                            })
                        })
                    })
                } else {
                    common.borderBottomBlue(this.wbsHierarchyInputBar);
                    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB).then(() => {
                        this.wbsHierarchyInput.getAttribute('ng-reflect-model').then((enteredValue) => {
                            const levelsApplied = Number.parseInt(enteredValue);
                            expect(levelsApplied).toEqual(newValue);
                            expect(this.createButton.isEnabled()).toBeTruthy();
                            common.retrieveCount(this.hierarchyLevelTextBoxes).then(() => {
                                expect(MyGlobals.retrievedCount).toBe(levelsApplied);
                            })
                        })
                    })
                }
            })
        })
    }

    //Method to ensure that WBS hierarchy levels is inline editable
    wbsHierarchyLevelsShouldBeInlineEditable(newValue): void {
        this.wbsHierarchyInput.click();
        common.borderBottomBlue(this.wbsHierarchyInputBar);
        this.editWBSHierarchyLevels(newValue);
    }

    //Method to enter an unsupported character into WBS hierarchy level text input area
    enterUnsupportedChar(unsupportedChar, textInputfield, previousValue): void {
        textInputfield.clear().then(() => {
            textInputfield.sendKeys(unsupportedChar).then(() => {
                common.borderBottomBlue(this.wbsHierarchyInputBar);
                browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB)
                expect(this.wbsHierarchyInput.getAttribute('ng-reflect-model')).toBe(previousValue);
            });
        })
    }

    //Method to ensure that the WBS hierarchy levels reads only numbers 
    unsupportedCharCostCategory(textInputfield, previousValue): void {
        const unsupportedChar = ['~', '!', '@', '#', '$', '%', '^', '&', '*', '(', ')', '_', '+', '`', '-', '=', '{', '}', '|', '[', ']', '\\', ':', '"', ';', '\'', '<', '>', '?', '/', '.', ',', 'q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', 'a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'z', 'x', 'c', 'v', 'b', 'n', 'm']
        for (let i = 0; i <= unsupportedChar.length; i++) {
            this.enterUnsupportedChar(unsupportedChar[i], textInputfield, previousValue);
        }
    }

    //Method to ensure that the maxlength of WBS hierarchy level text input area is 1
    maxLengthOFWBSHierarchyLevelsTextInputAreaIsOne(): any {
        this.wbsHierarchyInput.clear().then(() => {
            this.wbsHierarchyInput.sendKeys(71);
            browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        }).then(() => {
            this.wbsHierarchyInput.getAttribute('ng-reflect-model').then((value) => {
                expect(value).toBe('7');
            })
            common.retrieveCount(this.hierarchyLevelTextBoxes).then(() => {
                expect(MyGlobals.retrievedCount).toBe(7);
            })
        })
    }

    //Method to name the WBS
    nameTheWBS(): any {
        common.clearTextFieldAndInputText(this.wbsNameInputText, common.fnRandomChar());
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB).then(() => {
            this.wbsNameInputText.getAttribute("ng-reflect-model").then((text) => {
                MyGlobals.newlyCreatedWBSName = text;
            })
            return MyGlobals.newlyCreatedWBSName;
        })
    }

    //Method to create new WBS
    createNewWBS(): any {
        systemLevelTables.newTableButton.click();
        systemLevelTables.newTableDropDownListItems.get(0).click();
        browserWaitHelper.waitForTextToBePresentInElement(this.wizard1Header, jsonWBSCreationWizard.titles.page1Title);
        this.nextButton.click();
        browserWaitHelper.waitForTextToBePresentInElement(this.wizard2Header, jsonWBSCreationWizard.titles.page2Title);
        this.nameTheWBS();
        this.createButton.click();
        common.retrieveCurrentSystemDate();
        common.retrieveCurrentSysDateAndSubtractOneMinuteFromIt();
        common.retrieveCurrentSysDateAndAddAMinuteToIt();

    }
}
