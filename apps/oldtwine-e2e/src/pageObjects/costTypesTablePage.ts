import { element, by, browser, protractor } from "protractor";
import { MyGlobals } from '../../globals';
import { CompanyDivisions } from './divisionsCompanySettingsPage';
import { Common } from "../utils/common.util";

const jsonCostTypesTable = require('../testData/costTypesTableData.json');
const jsonCommonData = require('../testData/commonData.json');

const companyDivisions = new CompanyDivisions();
const common = new Common();

export class CostTypeTable {

    costTypesBreadCrumb = element(by.css("a[class='crumb-title']"));
    costTypeTextTitle = element(by.className("text-title"));
    moreButton = element.all(by.id("cost-type-more-menuButton"));
    moreDropDownList = element.all(by.css("div > more-menu > div > ul"));
    moreDropDownListItemsRow1 = element.all(by.css("div[id='div-costtype-table'] div[class='contanier'] div:nth-child(1) hcworkspace-costtype-row div:nth-child(1) div:nth-child(1) div:nth-child(6) more-menu div ul li"));
    deleteOption = element.all(by.id("bsdropdown-noroute-item-Delete"));
    duplicateOption = element.all(by.id("bsdropdown-noroute-item-Duplicate"));
    columnHeaders = element.all(by.css("div[class='row align-items-center w-100 header-row'] > div[data-placement='top']"));
    costCategoryField = element.all(by.css("text-input > div")).get(0);
    costCategoryInputField = element.all(by.css("text-input > div > input"));
    costTypeDropDown = element.all(by.css("div[id='divCombo']"));
    dateModified = element.all(by.css("div[class='centerVertical col-3']"));
    costTypeDropDownList = element.all(by.css("div[class='dropdown-List'][id*=costtype]"));
    costTypeDropDownListItems = element.all(by.css("div[class='contanier'] div:nth-child(1) hcworkspace-costtype-row div div:nth-child(3) div combo-box div[id*='SuggestionsWithIcon'] div")); 
    costCategoryError = element(by.css("text-input > text-input-error > div[class='field-error-message']"));
    addButton = element(by.css("button[class='primary-button centerVertical d-flex flex-row text-button']"));
    newlyAddedRow = element(by.css("div[class='row-header-new']"));
    newCostCategoryName = element(by.css("input[id='costcategory-name-undefined']"));
    newCostCategoryNameBorderBottom = element(by.css("div[id='costcategory-name-undefinedBar']"));
    costTypePlaceholder = element(by.css("span[class='placeholder-text placeholder-style']"));
    costCategories = element.all(by.css("div[class='text-input-div-medium text-input-div-noborder']"));
    costTypeValue = element.all(by.className("flexColumnFill useEllipses"));
    newRowMoreButton = element.all(by.id("cost-type-more-menuButton")).get(5);
    newcostCategoryFieldError = element(by.css("div[id='costcategory-name-undefinedError']"))

    costTypeTableHeader = element(by.css("span[class='text-title']"));
    settingsIcon = element.all(by.css("div[class='icon-div']")).last();
    sidePanel = element(by.id("panel"));
    closeButton = element(by.css("i[id='close']"));
    pencilIcon = element(by.css("i[class='ticons ticons-edit cost-type-settings-edit']"));
    headerNameSidePanel = element.all(by.id("name-")).last();
    headerNameBarSidePanel = element(by.id("name-Bar"));
    headerNameErrorSidePanel = element(by.id("name-Error"));
    labelDateModified = element(by.id("dateModifiedCt"));
    labelLastModifiedBy = element(by.id("lastModifiedCT"));
    labelCreatedOn = element(by.id("createdOnCT"));
    dateModifiedSidePanel = element(by.css("span[id='dateModifiedCt1']"));
    lastModifiedSidePanel = element(by.css("span[id='lastModifiedCT1']"));
    createdOnSidePanel = element(by.id("createdOnCT1"));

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
        expect(this.newlyAddedRow.isPresent()).toBeTruthy();
        common.retrieveColor(this.newlyAddedRow, "background-color", jsonCostTypesTable.colorCodeRgb.rowBgColorEditState, jsonCostTypesTable.colorCodeRgba.rowBgColorEditState);
        common.borderbottomblue(this.newCostCategoryNameBorderBottom);
    }

    // Method to verify the dropdown list items of new cost category row
    verifyNewCostCategoryRowDropdownListItems(): any {
        const title = MyGlobals.costCategoryName;
        const newRowDropdownListItems = element.all(by.xpath('//input[@ng-reflect-model="' + title + '"]/ancestor::hcworkspace-costtype-row/div/div/div[3]/div/combo-box/div/div[2]/div/span[2]'));
        common.compareDropDownMenuItemsWithExpectedListItems(this.costTypeDropDown.last(), this.costTypeDropDownList.last(), newRowDropdownListItems, jsonCostTypesTable.dropDownListItems.costTypeDropDownListItems)
    }

    ensureEachDropdownListItemInNewlyAddedRowIsClickable(): any {
        const title = MyGlobals.costCategoryName;
        const newRowDropdownListItems = element.all(by.xpath('//input[@ng-reflect-model="' + title + '"]/ancestor::hcworkspace-costtype-row/div/div/div[3]/div/combo-box/div/div[2]/div'));
        common.validateAccessibilityOfDropDownListItems(this.costTypeDropDown.last(), newRowDropdownListItems)
    }

    makeSureCostTypeSuggestionChangesToDisplayItsOnHoverState(): any {
        const title = MyGlobals.costCategoryName;
        const newRowDropdownListItems = element.all(by.xpath('//input[@ng-reflect-model="' + title + '"]/ancestor::hcworkspace-costtype-row/div/div/div[3]/div/combo-box/div/div[2]/div'));
        this.costTypeDropDown.last().click().then(() => {
            browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ARROW_DOWN, protractor.Key.ARROW_DOWN).then(() => {
                common.retrieveColor(newRowDropdownListItems.get(1), "background-color", jsonCostTypesTable.colorCodeRgb.listItemColorOnHover, jsonCostTypesTable.colorCodeRgba.listItemColorOnHover);
            })
        })
    }

    ensureAccessibiltyOfNewRowCostTypeListItemsThroughArrowKeys(): any {
        const title = MyGlobals.costCategoryName;
        const newRowDropdownListItems = element.all(by.xpath('//input[@ng-reflect-model="' + title + '"]/ancestor::hcworkspace-costtype-row/div/div/div[3]/div/combo-box/div/div[2]/div/span[2]'));
        common.accessingDropDownListItemsUsingArrowKeys(this.costTypeDropDown.last(), newRowDropdownListItems);
    }

    //Method to delete all the cost category
    MakeSureMoreButtonHasOnlyDuplicateOptionWhenRowCountIsOne(): any {
        common.retrieveCount(this.moreButton);
        if (MyGlobals.retrievedCount > 1) {
            for (let i = MyGlobals.retrievedCount; i > 1; i--) {
                this.moreButton.first().click().then(() => {
                    this.moreDropDownListItemsRow1.getText().then((item) => {
                        expect(item).toEqual(jsonCostTypesTable.dropDownListItems.moreButtonDropDownListItems)
                    }).then(() => {
                        this.costCategoryInputField.first().getAttribute("ng-reflect-model").then((txt) => {
                            MyGlobals.costCategoryName = txt;
                            this.deleteOption.first().click();
                        }).then(() => {
                            this.retrieveCostCategoryList();
                        }).then(() => {
                            expect(MyGlobals.costCategoryListItems).not.toContain(MyGlobals.costCategoryName);
                        })
                    })
                })
            }
        }
        else if (MyGlobals.retrievedCount === 1) {
            this.moreButton.first().click().then(() => {
                this.moreDropDownList.first().getText().then((item) => {
                    expect(item).not.toContain(jsonCostTypesTable.expectedText.deleteText);
                    expect(item).toContain(jsonCostTypesTable.expectedText.duplicateText);
                })
            })
        }
    }

    //Method to add cost category 
    addMultipleCostCategory(): any {
        common.retrieveCount(this.moreButton).then(() => {
            if (MyGlobals.retrievedCount === 1) {
                for (let i = MyGlobals.retrievedCount; i <= 4; i++) {
                    this.addButton.click().then(() => {
                        this.newCostCategoryName.sendKeys(common.fnRandomChar()).then(() => {
                            browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
                        })
                    })
                }
            }
        })
    }

    //Method to retrieve available cost category list
    async retrieveCostCategoryList(): Promise<any> {
        const arr = [];
        await this.costCategoryInputField.each((item) => {
            common.mouseMove(item);
            item.getAttribute("ng-reflect-model").then((txt) => {
                arr.push(txt);
                MyGlobals.costCategoryListItems = arr;
            })
        })
        return MyGlobals.costCategoryListItems;
    }

    //Method to make sure that the cost category deleted through keyboard action is not displayed in cost type table
    ensureAbsenceOfCostCategoryThatIsDeletedThroughKeybboardAction(tabOrArrowDownKey, spaceOrEnterKey): any {
        this.costCategoryInputField.first().getText().then((costCategoryName) => {
            this.moreButton.first().sendKeys(protractor.Key.ENTER, tabOrArrowDownKey, tabOrArrowDownKey, spaceOrEnterKey).then(() => {
                this.retrieveCostCategoryList().then(() => {
                    expect(MyGlobals.costCategoryListItems).not.toContain(costCategoryName)
                })
            })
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
        if (MyGlobals.costCategoryRowCountAfterAdditionDeletionDuplication === 3) {
            this.costCategoryInputField.get(1).getAttribute('ng-reflect-model').then((value) => {
                expect(this.costCategoryInputField.get(2).getAttribute('ng-reflect-model')).toBe('Copy of ' + value);
            })
            this.costTypeValue.get(1).getText().then((costType) => {
                expect(this.costTypeValue.last().getText()).toBe(costType)
            }).then(() => {
                common.verifyRecordedModifiedDate(this.dateModified.last());
            })
        }
        else if (MyGlobals.costCategoryRowCountAfterAdditionDeletionDuplication === 4) {
            this.costCategoryInputField.get(1).getAttribute('ng-reflect-model').then((value) => {
                expect(this.costCategoryInputField.last().getAttribute('ng-reflect-model')).toBe('Copy 1 of ' + value);
            })
            this.costTypeValue.get(1).getText().then((costType) => {
                expect(this.costTypeValue.last().getText()).toBe(costType)
            }).then(() => {
                common.verifyRecordedModifiedDate(this.dateModified.last());
            })
        }
    }

    // Method to verify the last modified by
    // verifyLastModifiedBy(): any {
    //     dashboardPage.userProfileIcon.click();
    //     browserWaitHelper.waitForElement(projectInventory.userProfileName);
    //     projectInventory.userProfileName.getText().then((userName) => {
    //         this.dateModifiedSidePanel.get(1).getText().then((defaultName) => {
    //             expect(defaultName).toBe(userName);
    //         })
    //     })
    // }

}