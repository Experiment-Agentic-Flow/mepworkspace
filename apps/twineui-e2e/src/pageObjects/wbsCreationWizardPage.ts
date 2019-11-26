import { element, by, browser, promise } from 'protractor';
import { protractor } from 'protractor/built/ptor';
import { Common } from '../utils/common.util';
import { MyGlobals } from '../../../../apps/twineui-e2e/globals';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.util';
import { SystemLevelTables } from './systemLevelTable';
import { NavigationHelper } from '../utils/navigationHelper.util';

const common = new Common();
const browserWaitHelper = new BrowserWaitHelper();
const myGlobals = new MyGlobals();
const systemLevelTables = new SystemLevelTables();
const navigationHelper = new NavigationHelper();

const jsonWBSCreationWizard = require('../testData/wbsCreationWizardData.json');
const jsonCommon = require('../testData/commonData.json');
const firefoxSupport = require('../../../../node_modules/protractor-firefox-support/support.js')


export class WBSCreationWizard {
    wizard1Header = element(by.id("wizard1-title"));
    wbsName = element(by.id("bcrumb1"));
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
    wbsNameFieldLabel = element(by.id("nameLabel"));
    wbsNameInputText = element(by.css("input[id='name']"));
    createButton = element(by.id("createButton"));
    previousButton = element(by.id("previousButton"));
    wbsNameBorderBottom = element(by.id("nameBar"));
    wbsNameErrorMsg = element(by.id("nameError"));
    wbsHierarchyFieldLabel = element(by.id("wbs-hierarchy-field-label"));
    wbsHierarchyHintText = element(by.id("wbs-hierarchy"));
    wbsHierarchyInput = element(by.css("input[id='wbs-hierarchy-input']"));
    wbsHierarchyInputBar = element(by.id("wbs-hierarchy-inputBar"));
    wbsHierarchyInputError = element(by.id("wbs-hierarchy-inputError"));
    hierarchyLevelTextBoxes = element.all(by.css("div[id*='Bar']"));
    hierarchyLevelInputText = element.all(by.css("input[placeholder*='Hierarchy Level']"));
    hierarchyLevelInputError = element.all(by.css("div[id*='Error']"));
    minusSpinner = element(by.className("ticons ticons-subtract plus-minus-icon"));
    plusSpinner = element(by.className("ticons ticons-add plus-minus-icon"));
    wbsNameBreadcrumb = element(by.id("bcrumb1"));
    breadcrumb = element(by.id("bcrumb0"));
    settingsIcon = element(by.id("wbs-settings"));
    settingsPanel = element(by.id("panel"));
    wbsStatusButton = element(by.css("div[class='custom-control custom-switch align-self-end']"));
    wbsStatus = element(by.css("input[id='toggleOnlineSwitch']"));
    wbsStatusText = element(by.id("online-icon"));

    //Method to retrieve list of hierarchy level textboxes
    async retrieveExistingLevelNamesList(): Promise<any> {
        await this.hierarchyLevelInputText.each((item) => {
            browser.executeScript('var len = document.getElementsByTagName("input").length-1; var ele = document.getElementsByTagName("input")[len]; ele.scrollIntoView();');
            item.getAttribute('ng-reflect-model').then((levelName) => {
                MyGlobals.existingLevelNamesList.push(levelName);
                return MyGlobals.existingLevelNamesList;
            })
        })
    }

    //Method to make sure that each newly added hierarchy level text input box has a default level name
    newlyAddedLevelsShouldHaveDefaultLevelNames(): void {
        this.wbsHierarchyInput.click();
        this.wbsHierarchyInput.clear();
        this.wbsHierarchyInput.sendKeys(7);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB).then(() => {
            // myGlobals.existingLevelNamesList = new Array();
            this.retrieveExistingLevelNamesList();
        }).then(() => {
            expect(MyGlobals.existingLevelNamesList).toEqual(jsonWBSCreationWizard.expectedText.defaultLevelNames);
        })
    }

    //Method to make sure that level name textboxes are user editable
    levelNameTextInputFieldShouldBeUserEditable(levelToBeEditedIndexNumber: number, newName, updatedlevelName, nextClickableElementIndex?: number, backspaceIterationCount: number = 36): void {
        common.clearTextUsingBackspace(this.hierarchyLevelInputText.get(levelToBeEditedIndexNumber), backspaceIterationCount);
        common.borderBottomBlue(this.hierarchyLevelTextBoxes.get(levelToBeEditedIndexNumber));
        this.hierarchyLevelInputText.get(levelToBeEditedIndexNumber).sendKeys(newName);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB).then(() => {
            common.retrieveElementAttributeValueAndCompareItWithExpected(this.hierarchyLevelInputText.get(levelToBeEditedIndexNumber), "ng-reflect-model", updatedlevelName);
            if (nextClickableElementIndex != null) {
                common.borderBottomBlue(this.hierarchyLevelTextBoxes.get(nextClickableElementIndex));
            }
        })
    }

    //Make sure that the error message for duplicate WBS level is displayed
    ensureDuplicateWBSLevelNotPermitted(fieldErrorBorderBottom1, fieldError1, fieldErrorBorderBottom2?, fieldError2?, expectedFieldErrorCount: number = 1): void {
        common.borderBottomRed(fieldErrorBorderBottom1);
        expect(fieldError1.getText()).toBe(jsonWBSCreationWizard.errorString.duplicateLevel);
        if (fieldError2 != null) {
            common.borderBottomRed(fieldErrorBorderBottom2);
            expect(fieldError2.getText()).toBe(jsonWBSCreationWizard.errorString.duplicateLevel);
        }
        expect(this.createButton.isEnabled()).toBeFalsy();
        expect(this.wbsHierarchyInput.isEnabled()).toBeTruthy();
        expect(this.minusSpinner.isEnabled()).toBeTruthy();
        expect(this.plusSpinner.isEnabled()).toBeTruthy();
        expect(this.hierarchyLevelInputError.count()).toEqual(expectedFieldErrorCount);
    }

    //Method to make sure that create button, plus spinner and wbs hierarchy input are enabled
    ensureCreateBtnSpinnersAndWBSHierarchyInputAreEnabled(): void {
        expect(this.createButton.isEnabled()).toBeTruthy();
        expect(this.plusSpinner.isEnabled()).toBeTruthy();
        expect(this.minusSpinner.isEnabled()).toBeTruthy();
        expect(this.wbsHierarchyInput.isEnabled()).toBeTruthy();
    }

    //Method to verify the state of create button, plus spinner, minus spinner and WBS hierarchy input when there is an error in the page
    verifyTheStateOfCreateBtnSpinnersWBSHierarchyInputWhenThereIsAnError(): void {
        expect(this.createButton.isEnabled()).toBeFalsy();
        expect(this.plusSpinner.isEnabled()).toBeTruthy();
        expect(this.minusSpinner.isEnabled()).toBeTruthy();
        expect(this.wbsHierarchyInput.isEnabled()).toBeTruthy();
    }

    //Method to add a hierarchy level by clicking on the plus spinner
    addNewLevel(expectedHierarchyLevelCount: number, newlyAddedLevelIndexNumber: number, expectedLevelName: string): void {
        this.plusSpinner.click()
        expect(this.hierarchyLevelInputText.count()).toEqual(expectedHierarchyLevelCount);
        common.retrieveElementAttributeValueAndCompareItWithExpected(this.hierarchyLevelInputText.get(newlyAddedLevelIndexNumber), "ng-reflect-model", expectedLevelName);
    }

    //Method to decrement a hierarchy level count
    decrementALevel(expectedHierarchyLevelCount: number): void {
        this.minusSpinner.click()
        expect(this.hierarchyLevelInputText.count()).toEqual(expectedHierarchyLevelCount);
    }

    //Method to check for duplicate WBS level in numeric input
    async duplicateLevelNameCheckInNumericInput(): Promise<void> {
        this.levelNameTextInputFieldShouldBeUserEditable(0, jsonWBSCreationWizard.expectedText.defaultLevelNames[2], jsonWBSCreationWizard.expectedText.defaultLevelNames[2], 1, 8);
        this.levelNameTextInputFieldShouldBeUserEditable(1, jsonWBSCreationWizard.expectedText.defaultLevelNames[3], jsonWBSCreationWizard.expectedText.defaultLevelNames[3], null, 8);
        common.clearTextUsingBackspace(this.wbsHierarchyInput, 1);
        await browser.driver.switchTo().activeElement().sendKeys(4, protractor.Key.TAB).then(() => {
            expect(this.hierarchyLevelInputText.count()).toEqual(4);
            common.retrieveElementAttributeValueAndCompareItWithExpected(this.hierarchyLevelInputText.get(2), "ng-reflect-model", jsonWBSCreationWizard.expectedText.defaultLevelNames[2]);
            common.retrieveElementAttributeValueAndCompareItWithExpected(this.hierarchyLevelInputText.get(3), "ng-reflect-model", jsonWBSCreationWizard.expectedText.defaultLevelNames[3]);
            this.ensureDuplicateWBSLevelNotPermitted(this.hierarchyLevelTextBoxes.get(2), this.hierarchyLevelInputError.first(), this.hierarchyLevelTextBoxes.get(3), this.hierarchyLevelInputError.get(1), 2);
            common.borderBottomWhite(this.hierarchyLevelTextBoxes.first());
            common.borderBottomWhite(this.hierarchyLevelTextBoxes.get(1));
        })
    }

    //Method to make sure that the user is allowed to access other components in the page when there is an error message in hierarchy level container
    ensureFocusIsNotRetainedWhenThereIsAFieldError(): void {
        browser.getCapabilities().then((capabilities) => {
            const browserName = capabilities.get('browserName');
            if (browserName === 'firefox') {
                common.clearTextUsingBackspace(this.hierarchyLevelInputText.get(0), 8);
                browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
                console.log("Execute this test case manually in firefox");
            } else {
                browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.BACK_SPACE, protractor.Key.TAB);
                // browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB), protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB), protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB), protractor.Key.BACK_SPACE, protractor.Key.TAB)
            }
        }).then(() => {
            common.retrieveElementAttributeValueAndCompareItWithExpected(this.hierarchyLevelInputText.get(0), "ng-reflect-model", jsonWBSCreationWizard.expectedText.defaultLevelNames[0]);
            common.borderBottomWhite(this.hierarchyLevelTextBoxes.get(0));
            common.borderBottomBlue(this.hierarchyLevelTextBoxes.get(1));
            common.borderBottomWhite(this.hierarchyLevelTextBoxes.get(2));
            this.ensureDuplicateWBSLevelNotPermitted(this.hierarchyLevelTextBoxes.get(3), this.hierarchyLevelInputError.first());
        })
    }

    //Method to increment/decrement WBS hierarchy levels by clicking on respective spinners
    incrementOrDecrementWBSHierarchyLevels(spinner): void {
        for (let i = 1; i <= 7; i++) {
            this.wbsHierarchyInput.getAttribute('ng-reflect-model').then((currentValue) => {
                const existingLevelsOfHierarchy = Number.parseInt(currentValue);
                console.log("existing:" + existingLevelsOfHierarchy);
                spinner.click().then(() => {
                    MyGlobals.existingLevelNamesList = new Array();
                    this.retrieveExistingLevelNamesList().then(() => {
                        this.wbsHierarchyInput.getAttribute('ng-reflect-model').then((valueAfterClickingTheSpinner) => {
                            const levelsApplied = Number.parseInt(valueAfterClickingTheSpinner);
                            console.log("incremented:" + levelsApplied);
                            spinner.getAttribute('class').then((spinnerName) => {
                                if (existingLevelsOfHierarchy === 7 && spinnerName === 'ticons ticons-add plus-minus-icon') {
                                    common.borderBottomRed(this.wbsHierarchyInputBar);
                                    expect(this.wbsHierarchyInputError.getText()).toBe(jsonWBSCreationWizard.errorString.maxLevel);
                                    expect(this.createButton.isEnabled()).toBeFalsy();
                                    expect(levelsApplied).toEqual(existingLevelsOfHierarchy);
                                    expect(MyGlobals.existingLevelNamesList).not.toContain("Level " + (existingLevelsOfHierarchy + 1))
                                    common.retrieveCount(this.hierarchyLevelInputText).then(() => {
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
                                    common.retrieveCount(this.hierarchyLevelInputText).then(() => {
                                        console.log("retrievedCount:" + MyGlobals.retrievedCount)
                                        expect(MyGlobals.retrievedCount).toBe(levelsApplied);
                                    })
                                } else {
                                    common.borderBottomBlue(this.wbsHierarchyInputBar);
                                    browserWaitHelper.waitForExpectedConditionsUsingOr(this.wbsHierarchyInput, existingLevelsOfHierarchy + 1, existingLevelsOfHierarchy - 1);
                                    if (spinnerName === 'ticons ticons-add plus-minus-icon') {
                                        console.log(MyGlobals.existingLevelNamesList);
                                        expect(MyGlobals.existingLevelNamesList).toContain("Level " + levelsApplied)
                                    } else {
                                        console.log(MyGlobals.existingLevelNamesList);
                                        expect(MyGlobals.existingLevelNamesList).not.toContain("Level " + existingLevelsOfHierarchy)
                                    }
                                    expect(this.createButton.isEnabled()).toBeTruthy();
                                    common.retrieveCount(this.hierarchyLevelInputText).then(() => {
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
                    MyGlobals.existingLevelNamesList = new Array();
                    this.retrieveExistingLevelNamesList().then(() => {
                        this.wbsHierarchyInput.getAttribute('ng-reflect-model').then((valueAfterClickingTheSpinner) => {
                            const levelsApplied = Number.parseInt(valueAfterClickingTheSpinner);
                            console.log("incremented:" + levelsApplied);
                            spinner.getAttribute('class').then((spinnerName) => {
                                if (existingLevelsOfHierarchy === 7 && spinnerName === 'ticons ticons-add plus-minus-icon') {
                                    common.borderBottomRed(this.wbsHierarchyInputBar);
                                    expect(this.wbsHierarchyInputError.getText()).toBe(jsonWBSCreationWizard.errorString.maxLevel);
                                    expect(this.createButton.isEnabled()).toBeFalsy();
                                    expect(levelsApplied).toEqual(existingLevelsOfHierarchy);
                                    expect(MyGlobals.existingLevelNamesList).not.toContain("Level " + (existingLevelsOfHierarchy + 1))
                                    common.retrieveCount(this.hierarchyLevelInputText).then(() => {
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
                                    common.retrieveCount(this.hierarchyLevelInputText).then(() => {
                                        console.log("retrievedCount:" + MyGlobals.retrievedCount)
                                        expect(MyGlobals.retrievedCount).toBe(levelsApplied);
                                    })
                                } else {
                                    common.borderBottomBlue(this.wbsHierarchyInputBar);
                                    browserWaitHelper.waitForExpectedConditionsUsingOr(this.wbsHierarchyInput, existingLevelsOfHierarchy + 1, existingLevelsOfHierarchy - 1);
                                    if (spinnerName === 'ticons ticons-add plus-minus-icon') {
                                        console.log(MyGlobals.existingLevelNamesList);
                                        expect(MyGlobals.existingLevelNamesList).toContain("Level " + levelsApplied)
                                    } else {
                                        console.log(MyGlobals.existingLevelNamesList);
                                        expect(MyGlobals.existingLevelNamesList).not.toContain("Level " + existingLevelsOfHierarchy)
                                    }
                                    expect(this.createButton.isEnabled()).toBeTruthy();
                                    common.retrieveCount(this.hierarchyLevelInputText).then(() => {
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
            });
        }
    }


    //Method to manually edit the WBS hierarchy level count
    editWBSHierarchyLevels(newValue: number): void {
        this.wbsHierarchyInput.getAttribute('ng-reflect-model').then((currentValue) => {
            const existingLevelsOfHierarchy = Number.parseInt(currentValue);
            common.borderBottomBlue(this.wbsHierarchyInputBar);
            browser.driver.switchTo().activeElement().clear();
            this.wbsHierarchyInput.sendKeys(newValue).then(() => {
                if (newValue > 7) {
                    common.borderBottomRed(this.wbsHierarchyInputBar);
                    expect(this.wbsHierarchyInputError.getText()).toBe(jsonWBSCreationWizard.errorString.maxLevel);
                    expect(this.createButton.isEnabled()).toBeFalsy();
                    this.plusSpinner.click().then(() => {
                        this.wbsHierarchyInput.getAttribute('ng-reflect-model').then((enteredValue) => {
                            const levelsApplied = Number.parseInt(enteredValue);
                            common.borderBottomBlue(this.wbsHierarchyInputBar);
                            MyGlobals.appliedLevels = levelsApplied;
                            expect(MyGlobals.appliedLevels).toEqual(existingLevelsOfHierarchy);
                            expect(this.createButton.isEnabled()).toBeTruthy();
                            common.retrieveCount(this.hierarchyLevelInputText).then(() => {
                                expect(MyGlobals.retrievedCount).toBe(MyGlobals.appliedLevels);
                            })
                        })
                    })
                } else if (newValue === 0) {
                    common.borderBottomBlue(this.wbsHierarchyInputBar);
                    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER).then(() => {
                        this.wbsHierarchyInput.getAttribute('ng-reflect-model').then((enteredValue) => {
                            const levelsApplied = Number.parseInt(enteredValue);
                            MyGlobals.appliedLevels = levelsApplied;
                            expect(MyGlobals.appliedLevels).toEqual(1);
                            expect(this.createButton.isEnabled()).toBeTruthy();
                            common.retrieveCount(this.hierarchyLevelInputText).then(() => {
                                expect(MyGlobals.retrievedCount).toBe(MyGlobals.appliedLevels);
                            })
                        })
                    })
                } else {
                    common.borderBottomBlue(this.wbsHierarchyInputBar);
                    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB).then(() => {
                        this.wbsHierarchyInput.getAttribute('ng-reflect-model').then((enteredValue) => {
                            const levelsApplied = Number.parseInt(enteredValue);
                            MyGlobals.appliedLevels = levelsApplied;
                            expect(MyGlobals.appliedLevels).toEqual(newValue);
                            expect(this.createButton.isEnabled()).toBeTruthy();
                            common.retrieveCount(this.hierarchyLevelInputText).then(() => {
                                expect(MyGlobals.retrievedCount).toBe(MyGlobals.appliedLevels);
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
        textInputfield.click();
        common.clearTextUsingBackspace(textInputfield, 1);
        textInputfield.sendKeys(unsupportedChar).then(() => {
            common.borderBottomBlue(this.wbsHierarchyInputBar);
            browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB).then(() => {
                browser.sleep(2000);
                expect(this.wbsHierarchyInput.getAttribute('ng-reflect-model')).toBe(previousValue);
            })
        });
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
        this.wbsHierarchyInput.click();
        this.wbsHierarchyInput.clear().then(() => {
            this.wbsHierarchyInput.sendKeys(11);
            browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        }).then(() => {
            this.wbsHierarchyInput.getAttribute('ng-reflect-model').then((value) => {
                expect(value).toBe('1');
            })
            common.retrieveCount(this.hierarchyLevelInputText).then(() => {
                expect(MyGlobals.retrievedCount).toBe(1);
            })
        })
    }

    //Method to name the WBS
    nameTheWBS(): any {
        browser.sleep(3000);
        this.wbsNameInputText.click();
        common.borderBottomBlue(this.wbsNameBorderBottom);
        common.clearTextFieldAndInputText(this.wbsNameInputText, common.fnRandomChar());
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB).then(() => {
            this.wbsNameInputText.getAttribute("ng-reflect-model").then((text) => {
                MyGlobals.newlyCreatedWBSName = text;
            })
            return MyGlobals.newlyCreatedWBSName;
        })
    }

    //Method to create a new WBS and change the status to Online
    createWbsAndChangeTheStatusToOnline(): any {
        common.clickOnElement(systemLevelTables.newTableButton);
        common.clickOnElement(systemLevelTables.newTableDropDownListItems.first());
        browser.sleep(3000);
        browserWaitHelper.waitForTextToBePresentInElement(this.wizard2Header, jsonWBSCreationWizard.titles.pageTitle);
        this.wbsNameInputText.click();
        common.clearTextFieldAndInputText(this.wbsNameInputText, common.fnRandomChar());
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB).then(() => {
            browser.sleep(4000);
            this.wbsNameInputText.click();
            browser.driver.switchTo().activeElement().getAttribute("ng-reflect-model").then((text) => {
                MyGlobals.newlyCreatedWBSName = text;
            })
            this.createButton.click();
            browserWaitHelper.waitForElement(this.wbsNameBreadcrumb);
            this.breadcrumb.click();
            browser.sleep(3000);
            common.mouseMove(systemLevelTables.unitsRowHeader);
            systemLevelTables.retrieveString(systemLevelTables.wbsTableNames.last(), MyGlobals.newlyCreatedWBSName);
            systemLevelTables.wbsMoreButton.last().click();
            systemLevelTables.wbsMoreMenuTableSharingOption.last().click();
            browser.sleep(3000);
            expect(this.wbsStatusText.getText()).toBe(jsonWBSCreationWizard.hintText.onlineStatus);
            return MyGlobals.newlyCreatedWBSName;
        })
    }

    //Method to create new WBS
    createNewWBS(levelsToBeApplied: number): any {
        common.pageScrollBottom();
        systemLevelTables.newTableButton.click();
        systemLevelTables.newTableDropDownListItems.click();
        // browserWaitHelper.waitForTextToBePresentInElement(this.wizard1Header, jsonWBSCreationWizard.titles.page1Title);
        // this.nextButton.click();
        browserWaitHelper.waitForTextToBePresentInElement(this.wizard2Header, jsonWBSCreationWizard.titles.page2Title);
        this.nameTheWBS();
        this.wbsHierarchyInput.click();
        this.editWBSHierarchyLevels(levelsToBeApplied);
        this.createButton.click();
        common.retrieveCurrentSystemDate();
        common.retrieveCurrentSysDateAndSubtractOneMinuteFromIt();
        common.retrieveCurrentSysDateAndAddAMinuteToIt();
    }

    //Method to create multiple WBS Table
    createMultipleWBSTables(): void {
        this.createNewWBS(1);
        navigationHelper.navigateToCostLibrariesPage();
        this.createNewWBS(1);
        navigationHelper.navigateToCostLibrariesPage();
        this.createNewWBS(1);
        navigationHelper.navigateToCostLibrariesPage();
        this.createNewWBS(1);
    }
}
