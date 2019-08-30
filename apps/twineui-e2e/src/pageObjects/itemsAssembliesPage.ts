import { element, by, browser } from "protractor";
import { Common } from "../utils/common.util";
import { MyGlobals } from '../../../twineui-e2e/globals';
import { CostLibraryCreationWizard } from "../pageObjects/costLibraryCreationWizard";

const common = new Common();
const jsonItemsAssemblies = require('../testData/itemsAssembliesData.json');
const jsonItemsPage = require('../testData/itemsAssembliesData.json');
const costLibraryCreationWizard = new CostLibraryCreationWizard();
const jsonCostLibraryCreationWizard = require('../testData/costLibraryCreationWizardData.json');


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
    costCenterErrorMsg = element(by.id("panelCostCentersError"));

    costCenterChips = element.all(by.css("div[class='chip centerVertical d-flex flex-row bd-highlight']"));
    costCenterChipIcon = element.all(by.css("mat-icon[id*='-chip-left-icon']"));
    moreButton = element.all(by.css("button[class='dropdown-toggle d-flex flex-row more-button']"));
    moreButtonDropDownList = element.all(by.css("ul[id='List']"));
    moreButtonDropDownListItems = element.all(by.css("more-menu > div > ul > li > a"));
    duplicateOption = element.all(by.css("a[title='Duplicate']"));
    deleteOption = element.all(by.css("a[title='Delete']"));
    itemRows = element.all(by.css("div[class='item-row-container']"));
    itemCodeBorderBottom = element.all(by.css("div[id*='codeBar']"));
    itemCodeInputText = element.all(by.css("input[placeholder='Code']"));
    costCategoryDropdown = element.all(by.css("div[id='item::costTypes']")).get(0);
    cCDropdownListItem1 = element.all(by.css("span[id*='item::costTypesSuggestions']")).get(0);
    cCDropdownListItem1Dropbox = element.all(by.css("custom-checkbox[ng-reflect-id='item--costTypesSuggestions-che']")).get(0);
    cCDropdownListItem2 = element.all(by.css("span[id*='item::costTypesSuggestions']")).get(1);
    cCDropdownListItem3 = element.all(by.css("span[id*='item::costTypesSuggestions']")).get(2);
    costFieldPlaceholder1 = element.all(by.css("div[class='nocost-text']")).get(0);
    costFieldPlaceholder2 = element.all(by.css("div[class='nocost-text']")).get(1);
    costTypeRowLabel = element.all(by.css("span[id*=':COSTLABEL']"));
    costTabLayout = element.all(by.css("div[id*='tab1content']")).get(0);
    itemRowExpandIcon = element.all(by.css("i[class='ticons ticons-chevron_down']"));
    costTypeTab = element.all(by.css("div[class='tab-header-active']"));
    itemsPageSnackbar = element(by.css("tr td[class='snacktext']"));
    snackBarUndo = element(by.css("#snackbar-btn-txt"));
    settingsPanel = element(by.id("panel"));
    settingsPanelClose = element(by.css("i[class = 'ticons ticons-content_close twine-icon-button']"));
    toolTipSettingsPanelCloseIcon = element(by.id("close"));
    costCenterChips = element(by.css("chip[class='drop-box pb-1']"));
    itemCodeError = element(by.id("item--codeError"));
    expandCollapseIcon = element(by.css("i[class = 'ticons ticons-chevron_down']"));
    itemDescriptionInputText = element(by.css("input[id*=':description']"));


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
        const costCenterWith31CharacterInput = element(by.css("div[class='chip-text useEllipses'][title='" + title + "']"))
        expect(costCenterWith31CharacterInput.isPresent()).toBeFalsy();
    }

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

    //Method to retrieve exact string
    retrieveExactString(ele, expectedString): any {
        ele.getText().then((text) => {
            const trimmedText = text.trim();
            expect(trimmedText).toBe(expectedString);
        })
    }

    //Method to retrieve exact string
    retrievePartialString(ele, ele1): any {
        ele.getText().then((text) => {
            const trimmedText = text.trim();
            ele1.getText().then((text1) => {
                const trimmedText1 = text1.trim();
            expect(trimmedText).toContain(trimmedText1);
        })
    })
    }
}