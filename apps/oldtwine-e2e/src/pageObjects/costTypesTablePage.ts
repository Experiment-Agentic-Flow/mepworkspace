import { element, by, browser, protractor } from "protractor";
import { MyGlobals } from '../../globals';
import { CompanyDivisions } from './divisionsCompanySettingsPage';
import { Common } from "../utils/common.util";
import { NavigationHelper } from '../utils/navigationHelper.util';

const jsonCostTypesTable = require('../testData/costTypesTableData.json');
const jsonCompanyDivisions = require('../testData/divisionsCompanySettingsData.json');

const companyDivisions = new CompanyDivisions();
const navigationHelper = new NavigationHelper();
const common = new Common();
const moreOptions = [];


export class CostTypeTable {

    // //input[@ng-reflect-model='qwer']/ancestor::hcworkspace-costtype-row/div/div/div[3]/div/combo-box/div/div[2]/div
    costTypesBreadCrumb = element(by.css("a[class='crumb-title']"));
    moreButton = element.all(by.id("cost-type-more-menuButton"));
    moreButtonDropDownList = element.all(by.css("div > more-menu > div > ul"));
    moreButtonDropDownListItems = element.all(by.css("hcworkspace-costtypetable > div > div:nth-child(2) > div:nth-child(3) > hcworkspace-costtype-row > div > div > div:nth-child(6) > more-menu > div > ul > li > a"));
    deleteOption = element.all(by.id("bsdropdown-noroute-item-Delete"));
    duplicateOption = element.all(by.id("bsdropdown-noroute-item-Duplicate"));
    columnHeaders = element.all(by.css("div[class='row align-items-center w-100 header-row'] > div[data-placement='top']"));
    costCategoryField = element.all(by.css("text-input > div")).get(0);
    costCategoryInputField = element.all(by.css("text-input > div > input")).get(0);
    costTypeDropDown = element.all(by.css("div[id='divCombo']"));
    dateModified = element.all(by.css("div[class='centerVertical col-3']"));
    costTypeDropDownList = element.all(by.css("div[class='dropdown-List'][id*=costtype]"));
    costTypeDropDownListItems = element.all(by.css("hcworkspace-costtypetable > div > div:nth-child(2) > div:nth-child(3) > hcworkspace-costtype-row > div > div > div:nth-child(3) > div > combo-box > div > div:nth-child(2) > div > span:nth-child(2)"));
    costTypeDropDownListItemsColor = element.all(by.xpath("//hcworkspace-costtypetable/div/div[2]/div[3]/hcworkspace-costtype-row/div/div/div[3]/div/combo-box/div/div[2]/div"));
    costTypeDropDownListItemOther = element(by.xpath("//hcworkspace-costtypetable/div/div[2]/div[3]/hcworkspace-costtype-row/div/div/div[3]/div/combo-box/div/div[2]/div/span[2][@title='Other']"));
    costTypeDropDownNameRow1 = element(by.xpath("//hcworkspace-costtypetable/div/div[2]/div[3]/hcworkspace-costtype-row/div/div/div[3]/div/combo-box/div/div/div/span/span"));
    costCategoryError = element(by.css("text-input > text-input-error > div[class='field-error-message']"));
    addButton = element.all(by.css("button[class='primary-button centerVertical d-flex flex-row text-button']")).get(1);
    newAddedRow = element(by.css("div[class='row-header-new']"));
    newCostCategoryName = element(by.css("input[id='costcategory-name-undefined']"));
    newCostCategoryNameBorderBottom = element(by.css("div[id='costcategory-name-undefinedBar']"));
    costTypePlaceholder = element(by.css("span[class='placeholder-text placeholder-style']"));
    costCategories = element.all(by.css("div[class='text-input-div-medium text-input-div-noborder']"));
    newRowMoreButton = element.all(by.id("cost-type-more-menuButton")).get(5);
    newcostCategoryFieldError = element(by.css("div[id='costcategory-name-undefinedError']"));


    //Method to verify that the user is able to delete all the cost category
    deleteAllCostCategory(): any {
        browser.sleep(3000);
        this.moreButton.each((item) => {
            item.click().then(() => {
                this.deleteOption.click();
                browser.sleep(2000);
            });
        });
        expect(this.costCategoryField.isDisplayed()).toBeTruthy();
    }


    //Method to verify kebab options as delete and duplicate
    async verifyDeleteAndDuplicateOption(): Promise<any> {
        this.moreButton.count().then((moreIconCount) => {
            MyGlobals.moreIconCountCostTypeTable = moreIconCount;
            if (MyGlobals.moreIconCountCostTypeTable > 1) {
                this.moreButton.get(0).click().then(() => {
                    browser.sleep(2000).then(() => {
                        expect(this.duplicateOption.get(0).getText()).toBe(jsonCostTypesTable.expectedText.duplicateText);
                        expect(this.deleteOption.get(0).getText()).toBe(jsonCostTypesTable.expectedText.deleteText);
                        console.log("morethan1");
                    })
                })
            }
            else if (MyGlobals.moreIconCountCostTypeTable === 1) {
                this.moreButton.get(0).click().then(() => {
                    browser.sleep(2000).then(() => {
                        this.moreButtonDropDownList.first().getText().then((txt) => {
                            moreOptions.push(txt)
                        })
                    }).then(() => {
                        console.log(1);
                        expect(moreOptions).not.toContain(jsonCostTypesTable.expectedText.deleteText);
                    })
                })
            }

        })
    }

    //Method to Verify that error message is displayed when the user enters an unsupported special character in Cost Category input field
    unsupportedCharCostCategory(textField, errorMessage): void {

        const unSupportedChar = [companyDivisions.unsupported("{", textField, errorMessage, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        companyDivisions.unsupported("(", textField, errorMessage, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        companyDivisions.unsupported("}", textField, errorMessage, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        companyDivisions.unsupported(")", textField, errorMessage, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        companyDivisions.unsupported(",", textField, errorMessage, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        companyDivisions.unsupported("/", textField, errorMessage, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        companyDivisions.unsupported(":", textField, errorMessage, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        companyDivisions.unsupported(";", textField, errorMessage, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        companyDivisions.unsupported(">", textField, errorMessage, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        companyDivisions.unsupported("<", textField, errorMessage, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        companyDivisions.unsupported("=", textField, errorMessage, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        companyDivisions.unsupported("?", textField, errorMessage, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        companyDivisions.unsupported("]", textField, errorMessage, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        companyDivisions.unsupported("[", textField, errorMessage, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        companyDivisions.unsupported("|", textField, errorMessage, jsonCompanyDivisions.errorMessage.unSupportedCharError)]
    }

    //Method to ensure that the user is able to navigate through the drop down list items using keyboard Enter key
    selectDropDownListItemsUsingArrowKeySpace(comboBox, dropDownListItems, ): void {
        common.clickOnElement(comboBox);
        dropDownListItems.count().then((count) => {
            for (let i = 1; i <= count + 1; i++) {
                if (i === count + 1) {
                    break;
                }
                browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ARROW_DOWN);
                browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SPACE);
            }
            for (let i = 1; i <= count + 1; i++) {
                if (i === count + 1) {
                    break;
                }
                browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ARROW_UP);
                browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SPACE);
            }
        })
    }

    //Method to retrieve cost category count before adding a new cost category
    async retrieveCostCategoryRowCountBeforeAdding(): Promise<number> {
        await common.retrieveCount(this.costCategories);
        MyGlobals.costCategoryRowCountBeforeAdding = MyGlobals.retrievedCount;
        return MyGlobals.costCategoryRowCountBeforeAdding;
    }

    //Method to retrieve cost category count before adding a new cost category
    async retrieveCostCategoryRowCountAfterAdding(): Promise<number> {
        await common.retrieveCount(this.costCategories);
        MyGlobals.costCategoryRowCountAfterAdding = MyGlobals.retrievedCount;
        return MyGlobals.costCategoryRowCountAfterAdding;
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
        const costTypeDropDownButton = element(by.xpath('//input[@ng-reflect-model="'+ title +'"]/ancestor::hcworkspace-costtype-row/div/div/div[3]/div/combo-box/div/div[1]'));
        const costTypeDropDownList = element(by.xpath('//input[@ng-reflect-model="'+ title +'"]/ancestor::hcworkspace-costtype-row/div/div/div[3]/div/combo-box/div/div[2]'));
        const newRowDropdownListItems = element.all(by.xpath('//input[@ng-reflect-model="'+ title +'"]/ancestor::hcworkspace-costtype-row/div/div/div[3]/div/combo-box/div/div[2]/div/span[2]'));
            common.compareDropDownMenuItemsWithExpectedListItems(costTypeDropDownButton, costTypeDropDownList, newRowDropdownListItems, jsonCostTypesTable.dropDownListItems.costTypeDropDownListItems)
    }

    ensureEachDropdownListItemInNewlyAddedRowIsClickable(): any {
        const title = MyGlobals.ccName;
        const newRowDropdownListItems = element.all(by.xpath('//input[@ng-reflect-model="'+ title +'"]/ancestor::hcworkspace-costtype-row/div/div/div[3]/div/combo-box/div/div[2]/div/span[2]'));
        common.validateAccessibilityOfDropDownListItems(this.costTypeDropDown.last(), newRowDropdownListItems)
    }

    verifyThatTheColourChangesOnHoveringOverEachSuggestionBoxInTheDropdown(): any {
        const title = MyGlobals.ccName;
        const costTypeDropDownButton = element(by.xpath('//input[@ng-reflect-model="'+ title +'"]/ancestor::hcworkspace-costtype-row/div/div/div[3]/div/combo-box/div/div[1]'));
        const newRowDropdownListItemColor = element.all(by.xpath('//input[@ng-reflect-model="'+ title +'"]/ancestor::hcworkspace-costtype-row/div/div/div[3]/div/combo-box/div/div[2]/div'));
        costTypeDropDownButton.click().then(() => {
            browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ARROW_DOWN).then(() => {
                expect(newRowDropdownListItemColor.get(0).getCssValue("background-color")).toBe(jsonCostTypesTable.color.costTypeDropDownListItemsColor);
            })
        })
    }

    verifyDropdownListNavigationUsingKeyboardKeys(): any {
        const title = MyGlobals.ccName;
        const newRowDropdownListItems = element.all(by.xpath('//input[@ng-reflect-model="'+ title +'"]/ancestor::hcworkspace-costtype-row/div/div/div[3]/div/combo-box/div/div[2]/div/span[2]'));
        common.accessingDropDownListItemsUsingArrowKeys(this.costTypeDropDown.last(), newRowDropdownListItems);
    }
}