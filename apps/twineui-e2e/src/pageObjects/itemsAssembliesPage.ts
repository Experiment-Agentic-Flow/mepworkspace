import { element, by, browser } from "protractor";
import { Common } from "../utils/common.util";
import { MyGlobals } from '../../globals';


const common = new Common();
const jsonItemsAssemblies = require('../testData/itemsAssembliesData.json');


export class ItemsAssemblies {
    costLibrariesLink = element(by.css("a[id='bcrumb0'][href='/libraries']"));
    itemsTableColumn = element.all(by.css("span[class='column-heading-cell']")).get(1);
    settingsIcon = element(by.css("icon-button[id='settings']"));
    gridIcon = element(by.css("icon-button[id='gridon']"));
    filterIcon = element(by.css("icon-button[id='filter']"));
    addButton = element(by.css("primary-button[id='add-item']"));
    moreButton = element.all(by.css("button[class='dropdown-toggle d-flex flex-row more-button']"));
    moreButtonDropDownList = element.all(by.css("ul[id='List']"));
    moreButtonDropDownListItems = element.all(by.css("more-menu > div > ul > li > a"));
    duplicateOption = element.all(by.css("a[title='Duplicate']"));
    deleteOption = element.all(by.css("a[title='Delete']"));
    itemRows = element.all(by.css("div[class='item-row-container']"));
    itemCodeInputText = element.all(by.css("hcworkspace-cost-library > div > div > div:nth-child(2) >div > items-container > div > div:nth-child(3) > cdk-virtual-scroll-viewport > div > item-row-container > div > div > item-form-item-row > div > div > data-entry > div > text-input> div > input")).get(0);
    costLibraryPageHeader = element(by.css("div[id='title-header-text']"));
    itemsPageSnackbar = element(by.css("tr td[class='snacktext']"));
    snackBarUndo = element(by.css("#snackbar-btn-txt"));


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
                            MyGlobals.ccName = txt;
                            this.deleteOption.first().click();
                        }).then(() => {
                            this.retrieveItemsList();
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
}