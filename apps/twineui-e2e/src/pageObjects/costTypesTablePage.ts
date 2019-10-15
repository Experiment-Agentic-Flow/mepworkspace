import { element, by, browser, protractor } from "protractor";
import { MyGlobals } from '../../globals';
import { CompanyDivisions } from './divisionsCompanySettingsPage';
import { Common } from "../utils/common.util";
import { ItemsAssemblies } from "../pageObjects/itemsAssembliesPage";

const jsonCostTypesTable = require('../testData/costTypesTableData.json');
const jsonCommonData = require('../testData/commonData.json');

const companyDivisions = new CompanyDivisions();
const common = new Common();
const costLibraryCreationWizard = new ItemsAssemblies();
const itemsAssemblies = new ItemsAssemblies();

export class CostTypeTable {

    costTypesBreadCrumb = element(by.css("a[class='crumb-title']"));
    pageHeader = element(by.css("span[title='COST LIBRARIES AND SYSTEM-LEVEL TABLES']"));
    costTypeTextTitle = element(by.css("div[id='cost-type-tables-title-bar'] > a > span"));
    moreButton = element.all(by.id("cost-type-more-menuButton"));
    moreDropDownList = element.all(by.css("div > more-menu > div > ul"));
    moreDropDownListItemsRow1 = element.all(by.css("hcworkspace-costtypetable > div > div:nth-child(3) > div:nth-child(3) > div:nth-child(1) > hcworkspace-costtype-row > div > div > div:nth-child(5) > more-menu > div > ul > li"));
    deleteOption = element.all(by.id("bsdropdown-noroute-item-Delete"));
    duplicateOption = element.all(by.id("bsdropdown-noroute-item-Duplicate"));
    columnHeaders = element.all(by.css("div[class='row align-items-center w-100 header-row'] > div[data-placement='top']"));
    costCategoryField = element.all(by.css("text-input > div"));
    costCategoryInputField = element.all(by.css("input[placeholder='Enter a cost category name...']"));
    costTypeDropDown = element.all(by.css("button[class='dropdown-toggle bs-combo comboClass bs-combo-border']"));
    dateModified = element.all(by.css("div[ng-reflect-klass='centerVertical col-3 pr-2']"));
    costTypeDropDownField = element.all(by.css("span[class='selected-text']"));
    costTypeDropDownList = element.all(by.css("ul[class='dropdown-menu dropdown-list dropdown-menu-right show']"));
    costTypeDropDownListItemsRow1 = element.all(by.css("hcworkspace-costtypetable > div > div:nth-child(3) > div:nth-child(3) > div:nth-child(1) > hcworkspace-costtype-row  > div > div > div:nth-child(3) > div > bs-combo-box > div > ul > li"));
    costCategoryError = element(by.css("text-input > text-input-error > div[class='field-error-message']"));
    addButton = element(by.css("button[class='primary-button centerVertical d-flex flex-row text-button']"));
    newlyAddedRow = element(by.css("div[class='row-header-new']"));
    newCostCategoryName = element(by.css("input[id='costcategory-name-undefined']"));
    newCostCategoryNameBorderBottom = element.all(by.css("text-input > div")).last();
    newCostTypeDropDownField = element.all(by.css("span[class='placeholder-text']"));
    costTypePlaceholder = element(by.css("span[class='placeholder-text placeholder-style']"));
    costCategories = element.all(by.css("div[class='text-input-div-medium text-input-div-noborder']"));
    costTypeValue = element.all(by.className("flexColumnFill useEllipses"));
    newRowMoreButton = element.all(by.id("cost-type-more-menuButton")).get(5);
    newcostCategoryFieldError = element(by.css("div[id='costcategory-name-undefinedError']"));

    costTypeTableHeader = element(by.css("span[class='text-title']"));
    settingsIcon = element(by.id("settingsSvg"))
    settingsPanel = element(by.id("settingsPanel"));
    closeButton = element(by.css("div[id='closeButton']"));
    pencilIcon = element(by.css("i[class='ticons ticons-edit cost-type-settings-edit']"));
    tableNameInputTextBox = element(by.css("input[id='name-']"));
    tableNameBarSettingsPanel = element(by.id("name-Bar"));
    tableNameErrorSettingsPanel = element(by.id("name-Error"));
    labelDateModified = element(by.id("dateModifiedCt"));
    labelLastModifiedBy = element(by.id("lastModifiedCT"));
    labelCreatedOn = element(by.id("createdOnCT"));
    dateModifiedSettingsPanel = element.all(by.css("div[class='activity-details']")).get(0);
    lastModifiedSettingsPanel = element.all(by.css("div[class='activity-details']")).get(1);
    createdOnSettingsPanel = element.all(by.css("div[class='activity-details']")).get(2);

    snackBar = element(by.css("table[id='snackbar'] tr td "));
    snackBarUndo = element(by.css("table[id='snackbar'] tr td span"));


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
    ensureNewlyAddedLineItemIsInEditStatusAndWaterMark(): any {
        expect(this.newlyAddedRow.isPresent()).toBeTruthy();
        common.retrieveColor(this.newlyAddedRow, "background-color", jsonCostTypesTable.colorCodeRgb.rowBgColorEditState, jsonCostTypesTable.colorCodeRgba.rowBgColorEditState);
        expect(this.costCategoryInputField.last().getAttribute("placeholder")).toBe(jsonCostTypesTable.expectedText.costCategoryNameWaterMarkText);
        expect(this.newCostTypeDropDownField.last().getText()).toBe(jsonCostTypesTable.expectedText.costTypeWaterMarkText);
        common.borderBottomBlue(this.newCostCategoryNameBorderBottom);
    }

    // Method to verify the dropdown list items of new cost category row
    verifyNewCostCategoryRowDropdownListItems(): any {
        const title = MyGlobals.costCategoryName;
        const newRowDropdownListItems = element.all(by.xpath('//input[@ng-reflect-model="' + title + '"]/ancestor::hcworkspace-costtype-row/div/div/div[3]/div/bs-combo-box/div/ul/li'));
        common.compareDropDownMenuItemsWithExpectedListItems(this.costTypeDropDown.last(), this.costTypeDropDownList.last(), newRowDropdownListItems, jsonCostTypesTable.dropDownListItems.costTypeDropDownListItems)
    }

    ensureEachDropdownListItemInNewlyAddedRowIsClickable(): any {
        const title = MyGlobals.costCategoryName;
        const newRowDropdownListItems = element.all(by.xpath('//input[@ng-reflect-model="' + title + '"]/ancestor::hcworkspace-costtype-row/div/div/div[3]/div/combo-box/div/div[2]/div/span'));
        common.validateAccessibilityOfDropDownListItems(this.costTypeDropDown.last(), newRowDropdownListItems)
    }

    ensureAccessibiltyOfNewRowCostTypeListItemsThroughArrowKeys(): any {
        const title = MyGlobals.costCategoryName;
        const newRowDropdownListItems = element.all(by.xpath('//input[@ng-reflect-model="' + title + '"]/ancestor::hcworkspace-costtype-row/div/div/div[3]/div/combo-box/div/div[2]/div/span'));
        common.accessingDropDownListItemsUsingArrowKeys(this.costTypeDropDown.last(), newRowDropdownListItems);
    }

    //Method to delete all the cost category and ensure 
    async MakeSureMoreButtonHasOnlyDuplicateOptionWhenRowCountIsOne(): Promise<any> {
        await common.retrieveCount(this.moreButton).then(() => {
            if (MyGlobals.retrievedCount > 1) {
                for (let i = MyGlobals.retrievedCount; i > 1; i--) {
                    this.moreButton.first().click().then(() => {
                        this.deleteOption.first().click().then(() => {
                            browser.sleep(2000);
                        })
                    })
                }
                this.moreButton.first().click().then(() => {
                    this.moreDropDownList.first().getText().then((item) => {
                        expect(item).not.toContain(jsonCostTypesTable.expectedText.deleteText);
                        expect(item).toContain(jsonCostTypesTable.expectedText.duplicateText);
                    })
                })
            }
            else if (MyGlobals.retrievedCount === 1) {
                this.moreButton.first().click().then(() => {
                    this.moreDropDownList.first().getText().then((item) => {
                        expect(item).not.toContain(jsonCostTypesTable.expectedText.deleteText);
                        expect(item).toContain(jsonCostTypesTable.expectedText.duplicateText);
                    })
                })
            }
        })
    }

    //Method to add cost category 
    addMultipleCostCategory(): any {
        common.retrieveCount(this.moreButton).then(() => {
            if (MyGlobals.retrievedCount === 1) {
                for (let i = MyGlobals.retrievedCount; i <= 3; i++) {
                    this.addButton.click().then(() => {
                        this.costCategoryInputField.last().sendKeys(common.fnRandomChar()).then(() => {
                            this.costTypeDropDown.last().sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.ARROW_DOWN, protractor.Key.ENTER);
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

    //Method to retrieve string
    retrieveString(ele, expectedString): any {
        ele.getText().then((text) => {
            const trimmedText = text.trim();
            expect(trimmedText).toBe(expectedString);
        })
    }

    //Method to retrieve string
    retrieveStringByAttribute(ele, expectedString): any {
        ele.getAttribute("title").then((text) => {
            const trimmedText = text.trim();
            expect(trimmedText).toBe(expectedString);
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

    //Method to add a cost category to cost type table
    addACostCategory(): void {
        this.addButton.click();
        this.newCostCategoryName.sendKeys(common.fnRandomChar());
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    }

    //Method to verify that change in status of CL from settings panel is reflected on the tile in libraries page
    selectingCLTileWithSpecificName(): void {
        const title = MyGlobals.costLibrariesList;
        const clTile = element(by.xpath("//div/span[contains(text(), '" + title + "')]/ancestor::div[@id='cost-library-tile-view-card']/div/i"));
        clTile.click();
    }

}