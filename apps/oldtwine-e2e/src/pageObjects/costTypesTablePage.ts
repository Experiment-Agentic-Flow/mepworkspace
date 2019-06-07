import { element, by, browser, protractor } from "protractor";
import { MyGlobals } from '../../globals';
import { CompanyDivisions } from './divisionsCompanySettingsPage';
import { Common } from "../utils/common.util";

const jsonCostTypesTable = require('../testData/costTypesTableData.json');
const jsonCommonData = require('../testData/commonData.json');
const jsonCompanyDivisions = require('../testData/divisionsCompanySettingsData.json');

const companyDivisions = new CompanyDivisions();
const common = new Common();


export class CostTypeTable {

    costTypesBreadCrumb = element(by.css("a[class='crumb-title']"));
    costTypeTextTitle = element(by.className("text-title"));
    moreButton = element.all(by.id("cost-type-more-menuButton"));
    moreButtonDropDownList = element.all(by.css("div > more-menu > div > ul"));
    moreDropDownListItemsRow1 = element.all(by.css("div[id='div-costtype-table'] div[class='contanier'] div:nth-child(1) hcworkspace-costtype-row div:nth-child(1) div:nth-child(1) div:nth-child(6) more-menu div ul li"));
    moreButtonDropDownListItems = element.all(by.css("hcworkspace-costtypetable > div > div:nth-child(2) > div:nth-child(3) > hcworkspace-costtype-row > div > div > div:nth-child(6) > more-menu > div > ul > li > a"));
    moreDropDownListItems = element.all(by.css("hcworkspace-costtypetable > div > div:nth-child(2) > div > hcworkspace-costtype-row > div > div > div:nth-child(6) > more-menu > div > ul > li > a"));
    deleteOption = element.all(by.id("bsdropdown-noroute-item-Delete"));
    duplicateOption = element.all(by.id("bsdropdown-noroute-item-Duplicate"));
    columnHeaders = element.all(by.css("div[class='row align-items-center w-100 header-row'] > div[data-placement='top']"));
    costCategoryField = element.all(by.css("text-input > div")).get(0);
    costCategoryInputField = element.all(by.css("text-input > div > input"));
    costTypeDropDown = element.all(by.css("div[id='divCombo']"));
    dateModified = element.all(by.css("div[class='centerVertical col-3']"));
    costTypeDropDownList = element.all(by.css("div[class='dropdown-List'][id*=costtype]"));
    costTypeDropDownListItems = element.all(by.css("div[class='contanier'] div:nth-child(1) hcworkspace-costtype-row div div:nth-child(3) div combo-box div[id*='SuggestionsWithIcon'] div"));    costTypeDropDownListItemOther = element(by.xpath("//hcworkspace-costtypetable/div/div[2]/div[3]/hcworkspace-costtype-row/div/div/div[3]/div/combo-box/div/div[2]/div/span[2][@title='Other']"));
    costTypeDropDownNameRow1 = element(by.xpath("//hcworkspace-costtypetable/div/div[2]/div[3]/hcworkspace-costtype-row/div/div/div[3]/div/combo-box/div/div/div/span/span"));
    costCategoryError = element(by.css("text-input > text-input-error > div[class='field-error-message']"));
    addButton = element.all(by.css("button[class='primary-button centerVertical d-flex flex-row text-button']")).get(1);
    newAddedRow = element(by.css("div[class='row-header-new']"));
    newCostCategoryName = element(by.css("input[id='costcategory-name-undefined']"));
    newCostCategoryNameBorderBottom = element(by.css("div[id='costcategory-name-undefinedBar']"));
    costTypePlaceholder = element(by.css("span[class='placeholder-text placeholder-style']"));
    costCategories = element.all(by.css("div[class='text-input-div-medium text-input-div-noborder']"));
    costTypeValue = element.all(by.className("flexColumnFill useEllipses"));
    newRowMoreButton = element.all(by.id("cost-type-more-menuButton")).get(5);
    newcostCategoryFieldError = element(by.css("div[id='costcategory-name-undefinedError']"))

    //Method to Verify that error message is displayed when the user enters an unsupported special character in Cost Category input field
    unsupportedCharCostCategory(textField, errorMessage, borderBottomLocator): void {

        const unSupportedChar = [companyDivisions.unsupported("EE{", textField, errorMessage, jsonCommonData.errorString.unSupportedCharError, borderBottomLocator),
        companyDivisions.unsupported("EE(", textField, errorMessage, jsonCommonData.errorString.unSupportedCharError, borderBottomLocator),
        companyDivisions.unsupported("EE}", textField, errorMessage, jsonCommonData.errorString.unSupportedCharError, borderBottomLocator),
        companyDivisions.unsupported("EE)", textField, errorMessage, jsonCommonData.errorString.unSupportedCharError, borderBottomLocator),
        companyDivisions.unsupported("EE,", textField, errorMessage, jsonCommonData.errorString.unSupportedCharError, borderBottomLocator),
        companyDivisions.unsupported("EE/", textField, errorMessage, jsonCommonData.errorString.unSupportedCharError, borderBottomLocator),
        companyDivisions.unsupported("EE:", textField, errorMessage, jsonCommonData.errorString.unSupportedCharError, borderBottomLocator),
        companyDivisions.unsupported("EE;", textField, errorMessage, jsonCommonData.errorString.unSupportedCharError, borderBottomLocator),
        companyDivisions.unsupported("EE>", textField, errorMessage, jsonCommonData.errorString.unSupportedCharError, borderBottomLocator),
        companyDivisions.unsupported("EE<", textField, errorMessage, jsonCommonData.errorString.unSupportedCharError, borderBottomLocator),
        companyDivisions.unsupported("EE=", textField, errorMessage, jsonCommonData.errorString.unSupportedCharError, borderBottomLocator),
        companyDivisions.unsupported("EE?", textField, errorMessage, jsonCommonData.errorString.unSupportedCharError, borderBottomLocator),
        companyDivisions.unsupported("EE]", textField, errorMessage, jsonCommonData.errorString.unSupportedCharError, borderBottomLocator),
        companyDivisions.unsupported("EE[", textField, errorMessage, jsonCommonData.errorString.unSupportedCharError, borderBottomLocator),
        companyDivisions.unsupported("EE|", textField, errorMessage, jsonCommonData.errorString.unSupportedCharError, borderBottomLocator)]
    }

    //Method to retrieve cost category count before adding a new cost category
    async retrieveCostCategoryRowCountBeforeAdditionDeletionDuplication(): Promise<number> {
        await common.retrieveCount(this.costCategories).then(() => {
            MyGlobals.costCategoryRowCountBeforeAdditionDeletionDuplication = MyGlobals.retrievedCount;
        })
        return MyGlobals.costCategoryRowCountBeforeAdditionDeletionDuplication;
    }

    //Method to retrieve cost category count before adding a new cost category
    async retrieveCostCategoryRowCountAfterAdditionDeletionDuplication(): Promise<number> {
        await common.retrieveCount(this.costCategories).then(() => {
            MyGlobals.costCategoryRowCountAfterAdditionDeletionDuplication = MyGlobals.retrievedCount;
        })
        return MyGlobals.costCategoryRowCountAfterAdditionDeletionDuplication;
    }

    //Method to verify that upon clicking the Add button, a new row should be added to the bottom of the table with default focus in division field
    ensureNewlyAddedLineItemIsInEditStatus(): any {
        this.addButton.click();
        expect(this.newAddedRow.isPresent()).toBeTruthy().then(() => {
            this.newAddedRow.getCssValue("background-color").then((bgColour) => {
                expect(bgColour).toBe(jsonCostTypesTable.newTableRow.selectedBackgroundColour);
            })
        })
    }

    // Method to verify the new cost category row dropdown list items
    verifyNewCostCategoryRowDropdownListItems(): any {
        const title = MyGlobals.ccName;
        const costTypeDropDownButton = element(by.xpath('//input[@ng-reflect-model="' + title + '"]/ancestor::hcworkspace-costtype-row/div/div/div[3]/div/combo-box/div/div[1]'));
        const costTypeDropDownList = element(by.xpath('//input[@ng-reflect-model="' + title + '"]/ancestor::hcworkspace-costtype-row/div/div/div[3]/div/combo-box/div/div[2]'));
        const newRowDropdownListItems = element.all(by.xpath('//input[@ng-reflect-model="' + title + '"]/ancestor::hcworkspace-costtype-row/div/div/div[3]/div/combo-box/div/div[2]/div/span[2]'));
        common.compareDropDownMenuItemsWithExpectedListItems(costTypeDropDownButton, costTypeDropDownList, newRowDropdownListItems, jsonCostTypesTable.dropDownListItems.costTypeDropDownListItems)
    }

    ensureEachDropdownListItemInNewlyAddedRowIsClickable(): any {
        const title = MyGlobals.ccName;
        const newRowDropdownListItems = element.all(by.xpath('//input[@ng-reflect-model="' + title + '"]/ancestor::hcworkspace-costtype-row/div/div/div[3]/div/combo-box/div/div[2]/div/span[2]'));
        common.validateAccessibilityOfDropDownListItems(this.costTypeDropDown.last(), newRowDropdownListItems)
    }

    verifyThatTheColourChangesOnHoveringOverEachSuggestionBoxInTheDropdown(): any {
        const title = MyGlobals.ccName;
        const costTypeDropDownButton = element(by.xpath('//input[@ng-reflect-model="' + title + '"]/ancestor::hcworkspace-costtype-row/div/div/div[3]/div/combo-box/div/div[1]'));
        const newRowDropdownListItemColor = element.all(by.xpath('//input[@ng-reflect-model="' + title + '"]/ancestor::hcworkspace-costtype-row/div/div/div[3]/div/combo-box/div/div[2]/div'));
        costTypeDropDownButton.click().then(() => {
            browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ARROW_DOWN).then(() => {
                expect(newRowDropdownListItemColor.get(0).getCssValue("background-color")).toBe(jsonCostTypesTable.color.costTypeDropDownListItemsColor);
            })
        })
    }

    verifyDropdownListNavigationUsingKeyboardKeys(): any {
        const title = MyGlobals.ccName;
        const newRowDropdownListItems = element.all(by.xpath('//input[@ng-reflect-model="' + title + '"]/ancestor::hcworkspace-costtype-row/div/div/div[3]/div/combo-box/div/div[2]/div/span[2]'));
        common.accessingDropDownListItemsUsingArrowKeys(this.costTypeDropDown.last(), newRowDropdownListItems);
    }

    //Method to delete all the cost category
    MakeSureMoreButtonHasOnlyDeleteOptionWhenRowCountIsOne(): any {
        common.retrieveCount(this.moreButton);
        if (MyGlobals.retrievedCount > 1) {
            for (let i = MyGlobals.retrievedCount; i > 1; i--) {
                this.moreButton.first().click().then(() => {
                    this.moreButtonDropDownListItems.getText().then((item) => {
                        expect(item).toEqual(jsonCostTypesTable.dropDownListItems.moreButtonDropDownListItems)
                    }).then(() => {
                        this.costCategoryInputField.first().getAttribute("ng-reflect-model").then((txt) => {
                            MyGlobals.ccName = txt;
                            this.deleteOption.first().click();
                        }).then(() => {
                            this.retrieveCostCategoryList();
                        }).then(() => {
                            expect(MyGlobals.costCategoryListItems).not.toContain(MyGlobals.ccName);
                        })
                    })
                })
            }
        }
        else if (MyGlobals.retrievedCount === 1) {
            this.moreButton.first().click().then(() => {
                this.moreButtonDropDownList.first().getText().then((item) => {
                    expect(item).not.toContain(jsonCostTypesTable.expectedText.deleteText)
                })
            })
        }
    }


    //Method to delete all the cost categorys by keys
    async deleteCostCategoryThroughKeyboardAction(tabOrArrowDownKey, SpaceOrEnterKey): Promise<any> {
        await common.retrieveCount(this.moreButton);
        if (MyGlobals.retrievedCount > 1) {
            for (let i = MyGlobals.retrievedCount; i > 1; i--) {
                this.moreButton.first().click().then(() => {
                    this.moreButtonDropDownListItems.getText().then((item) => {
                        expect(item).toEqual(jsonCostTypesTable.dropDownListItems.moreButtonDropDownListItems)
                    }).then(() => {
                        this.costCategoryInputField.first().getAttribute("ng-reflect-model").then((txt) => {
                            MyGlobals.ccName = txt;
                            browser.driver.switchTo().activeElement().sendKeys(tabOrArrowDownKey, tabOrArrowDownKey, SpaceOrEnterKey);
                        }).then(() => {
                            this.retrieveCostCategoryList();
                        }).then(() => {
                            expect(MyGlobals.costCategoryListItems).not.toContain(MyGlobals.ccName);
                        })
                    })
                })
            }
        }
        else if (MyGlobals.retrievedCount === 1) {
            this.moreButton.first().click().then(() => {
                this.moreButtonDropDownList.first().getText().then((item) => {
                    expect(item).not.toContain(jsonCostTypesTable.expectedText.deleteText)
                })
            })
        }
    }


    //Method to add cost category 
    addMultipleCostCategory(): any {
        common.retrieveCount(this.moreButton);
        if (MyGlobals.retrievedCount === 1) {
            for (let i = MyGlobals.retrievedCount; i <= 2; i++) {
                this.addButton.click().then(() => {
                    this.newCostCategoryName.sendKeys(common.fnRandomChar());
                })
            }
        }
    }

    //Method to retrieve available cost category list
    async retrieveCostCategoryList(): Promise<any> {
        const arr = [];
        await this.costCategoryInputField.each((item) => {
            browser.actions().mouseMove(item).perform();
            item.getAttribute("ng-reflect-model").then((txt) => {
                arr.push(txt);
                MyGlobals.costCategoryListItems = arr;
            })
        })
        return MyGlobals.costCategoryListItems;
    }

    //Method to verify that the division drop down list doesn't contain deleted division
    verifyDeletedCostCategoryIsNotDispalyedInCostTypeTable(): any {
        this.addButton.click().then(() => {
            common.clearTextFieldAndInputText(this.newCostCategoryName, common.fnRandomChar());
            this.newCostCategoryName.getAttribute("ng-reflect-model").then((txt) => {
                MyGlobals.ccName = txt
            })
            browser.actions().sendKeys(protractor.Key.TAB);
        }).then(() => {
            this.moreButton.last().click().then(() => {
                this.deleteOption.last().click();
            })
        }).then(() => {
            this.retrieveCostCategoryList();
            expect(MyGlobals.costCategoryListItems).not.toContain(MyGlobals.ccName);
        })
    }

    //Method to duplicate an already existing Cost category
    duplicateAnAlreadyExistingCostCategory(moreButton, moreDropDownOptions): any {
        moreButton.click().then(() => {
            moreDropDownOptions.click().then(() => {
                common.retrieveCurrentSystemDate();
                common.retrieveCurrentSysDateAndSubtractOneMinuteFromIt();
                common.retrieveCurrentSysDateAndAddAMinuteToIt();
            })
        })        
    }

    //Method for retrieve Cost Category Duplicated line item details as started with copy of 
    async verifyTheDetailsOfDuplicatedCostCategory(): Promise<any> {
        await this.retrieveCostCategoryRowCountAfterAdditionDeletionDuplication();
        if (MyGlobals.costCategoryRowCountAfterAdditionDeletionDuplication === 2) {
            this.costCategoryInputField.first().getAttribute('ng-reflect-model').then((value) => {
                expect(this.costCategoryInputField.get(1).getAttribute('ng-reflect-model')).toBe('Copy of ' + value);
            })
            this.costTypeValue.first().getText().then((costType) => {
                expect(this.costTypeValue.get(1).getText()).toBe(costType)
            }).then(() => {
                common.verifyRecordedModifiedDate(this.dateModified.get(1));
            })

        }
        else if (MyGlobals.costCategoryRowCountAfterAdditionDeletionDuplication === 3) {
            this.costCategoryInputField.first().getAttribute('ng-reflect-model').then((value) => {
                expect(this.costCategoryInputField.last().getAttribute('ng-reflect-model')).toBe('Copy 1 of ' + value);
            })
            this.costTypeValue.get(1).getText().then((costType) => {
                expect(this.costTypeValue.get(2).getText()).toBe(costType)
            }).then(() => {
                common.verifyRecordedModifiedDate(this.dateModified.get(2));
            })
        }
    }
}