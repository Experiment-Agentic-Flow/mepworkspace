import { element, by, browser, protractor } from "protractor";
import { MyGlobals } from '../../../../apps/oldtwine-e2e/globals';
import { CompanyDivisions } from '../pageObjects/divisionsCompanySettingsPage';
import { Common } from "../utils/common.util";

const jsonCostTypesTable = require('../testData/costTypeViewDefaultData.json');
const jsonCompanyDivisions = require('../testData/divisionsCompanySettingsData.json');

const companyDivisions = new CompanyDivisions();
const common = new Common();

const moreOptions = [];


export class CostTypeTable {

    costTypesBreadCrumb = element(by.css("a[class='crumb-title']"));
    moreButton = element.all(by.id("cost-type-more-menuButton"));
    moreButtonDropDownList = element.all(by.css("div > more-menu > div > ul")).get(0);
    moreButtonDropDownListItems = element.all(by.css("hcworkspace-costtypetable > div > div:nth-child(2) > div:nth-child(3) > hcworkspace-costtype-row > div > div > div:nth-child(6) > more-menu > div > ul > li > a"));
    deleteOption = element.all(by.id("bsdropdown-noroute-item-Delete"));
    duplicateOption = element.all(by.id("bsdropdown-noroute-item-Duplicate"));
    columnHeaders = element.all(by.css("div[class='row align-items-center w-100 header-row'] > div[data-placement='top']"));
    costCategoryField = element.all(by.css("text-input > div")).get(0);
    costCategoryInputField = element.all(by.css("text-input > div > input")).get(0);
    costTypeDropDown = element.all(by.css("div[id='divCombo']")).get(0);
    dateModified = element.all(by.css("div[class='centerVertical col-3']"));
    costTypeDropDownList = element.all(by.css("div[class='dropdown-List'][id*=costtype]")).first();
    costTypeDropDownListItems = element.all(by.css("hcworkspace-costtypetable > div > div:nth-child(2) > div:nth-child(3) > hcworkspace-costtype-row > div > div > div:nth-child(3) > div > combo-box > div > div:nth-child(2) > div > span:nth-child(2)"));
    costTypeDropDownListItemsColor = element.all(by.xpath("//hcworkspace-costtypetable/div/div[2]/div[3]/hcworkspace-costtype-row/div/div/div[3]/div/combo-box/div/div[2]/div"));
    costTypeDropDownListItemOther = element(by.xpath("//hcworkspace-costtypetable/div/div[2]/div[3]/hcworkspace-costtype-row/div/div/div[3]/div/combo-box/div/div[2]/div/span[2][@title='Other']"));
    costTypeDropDownNameRow1 = element(by.xpath("//hcworkspace-costtypetable/div/div[2]/div[3]/hcworkspace-costtype-row/div/div/div[3]/div/combo-box/div/div/div/span/span"));
    costCategoryError = element(by.css("text-input > text-input-error > div[class='field-error-message']"));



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
                        this.moreButtonDropDownList.getText().then((txt) => {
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
    unsupportedCharCostCategory(): void {

        const unSupportedChar = [companyDivisions.unsupported("{", this.costCategoryInputField, this.costCategoryError, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        companyDivisions.unsupported("(", this.costCategoryInputField, this.costCategoryError, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        companyDivisions.unsupported("}", this.costCategoryInputField, this.costCategoryError, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        companyDivisions.unsupported(")", this.costCategoryInputField, this.costCategoryError, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        companyDivisions.unsupported(",", this.costCategoryInputField, this.costCategoryError, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        companyDivisions.unsupported("/", this.costCategoryInputField, this.costCategoryError, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        companyDivisions.unsupported(":", this.costCategoryInputField, this.costCategoryError, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        companyDivisions.unsupported(";", this.costCategoryInputField, this.costCategoryError, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        companyDivisions.unsupported(">", this.costCategoryInputField, this.costCategoryError, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        companyDivisions.unsupported("<", this.costCategoryInputField, this.costCategoryError, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        companyDivisions.unsupported("=", this.costCategoryInputField, this.costCategoryError, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        companyDivisions.unsupported("?", this.costCategoryInputField, this.costCategoryError, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        companyDivisions.unsupported("]", this.costCategoryInputField, this.costCategoryError, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        companyDivisions.unsupported("[", this.costCategoryInputField, this.costCategoryError, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        companyDivisions.unsupported("|", this.costCategoryInputField, this.costCategoryError, jsonCompanyDivisions.errorMessage.unSupportedCharError)]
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


}