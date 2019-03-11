import { browser, by, promise, ElementArrayFinder } from 'protractor';

export class QuotedItemsPage {
    itemsGrid = browser.element(by.id('gridContainer'));
    itemsDataGrid = this.itemsGrid.element(by.css('div[class^="dx-datagrid-rowsview"]'));
    itemsHeadersGrid = this.itemsGrid.element(by.css('div[class^="dx-datagrid-headers"]'));
    allColumnsInItemsHeadersGrid = this.itemsHeadersGrid.all(by.css('td[id^="dx-col-"]'));
    allGroupCategoryHeaderRowsInItemsDataGrid = this.itemsDataGrid.all(by.css('div[data-test-group-header="category"]'))

    getAllItemsFromItemNameColumnForAGroupCategory(groupCategory) : ElementArrayFinder{ 
        return this.itemsDataGrid.all(by.css('div[data-test-group="'+groupCategory+'"]')).filter((items)=>{
            return items.getAttribute('data-test-field').then((column)=>{
                return column === 'name';
            })
        })
    } 

    getNumberOfItemsInAGroupCategory(groupCategory) : promise.Promise<number> {
        return this.getAllItemsFromItemNameColumnForAGroupCategory(groupCategory).count();
    }

    /*getItemNamesOfItemsInAGroupCategory(groupCategory) : promise.Promise<string[]>{
        return this.getAllItemsFromItemNameColumnForAGroupCategory(groupCategory).then((items)=>{
            const allItemNames : string[] =[];
            items.forEach((item)=>{
                item.getText().then((itemName)=>{
                    allItemNames.push(itemName);
                })
            })
            return  allItemNames;
        })
    }*/
    /*getRequiredGroupCategory(requiredGroupCategory) : ElementArrayFinder{
        return this.allGroupCategoryHeaderRowsInItemsFromTakeoffDataGrid.filter((groupCategory)=>{
            return groupCategory.getText().then((categoryName)=>{
                return categoryName === requiredGroupCategory
            })            
        })
    }*/

    getNumberOfAllGroupCategoryHeaderRows() : promise.Promise<number> {
        return this.allGroupCategoryHeaderRowsInItemsDataGrid.count();
    }

    getNumberOfColumnsInItemsFromTakeoffGrid(): promise.Promise<number> {
        return this.allColumnsInItemsHeadersGrid.count();
    }

    getHeadresForItemsFromTakeoffGrid(): promise.Promise<string[]> {
        return this.getNumberOfColumnsInItemsFromTakeoffGrid().then((noOfColumns) => {
            const displayedGridColumnHeadres: string[] = [];
            for (let i = 0; i <noOfColumns; i++) {
                this.allColumnsInItemsHeadersGrid.get(i).getText().then((header) => {
                    displayedGridColumnHeadres.push(header)
                })
            }
            return displayedGridColumnHeadres;
        })
    }
} 