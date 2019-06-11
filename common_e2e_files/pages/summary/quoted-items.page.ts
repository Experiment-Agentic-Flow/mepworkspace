import { browser, by, promise, ElementArrayFinder } from 'protractor';

export class QuotedItemsPage {
    itemsGrid = browser.element(by.id('gridContainer'));
    itemsDataGrid = this.itemsGrid.element(by.css('div[class^="dx-datagrid-rowsview"]'));
    itemsHeadersGrid = this.itemsGrid.element(by.css('div[class^="dx-datagrid-headers"]'));
    allColumnsInItemsHeadersGrid = this.itemsHeadersGrid.all(by.css('td[id^="dx-col-"]'));
    allGroupCategoryHeaderRowsInItemsDataGrid = this.itemsDataGrid.all(by.css('div[data-test-group-header="category"]'))
    collapseGroup = this.itemsDataGrid.all(by.css('div[class="dx-datagrid-group-opened"]')).first();
    expandGroup = this.itemsDataGrid.all(by.css('div[class="dx-datagrid-group-closed"]')).first();

    getAllItemsFromItemNameColumnForAGroupCategory(groupCategory) : ElementArrayFinder{ 
        return this.itemsDataGrid.all(by.css('div[data-test-group="'+groupCategory+'"]')).filter((items)=>{
            return items.getAttribute('data-test-field').then((column)=>{
                return column === 'name';
            })
        })
    } 

    getAllQuantitiesFromQtyColumnFromAGroupCategory(groupCategory) : ElementArrayFinder{
        return this.itemsDataGrid.all(by.css('div[data-test-group="'+groupCategory+'"]')).filter((items)=>{
            return items.getAttribute('data-test-field').then((column)=>{
                return column === 'quantity';
            })
        })
    }

    getNumberOfItemsInAGroupCategory(groupCategory) : promise.Promise<number> {
        return this.getAllItemsFromItemNameColumnForAGroupCategory(groupCategory).count();
    }

    getAllItemNamesFromAGroupCategory(groupCategory) : promise.Promise<string[]> {
        return this.getNumberOfItemsInAGroupCategory(groupCategory).then((noOfItems)=>{
            return this.getAllItemsFromItemNameColumnForAGroupCategory(groupCategory).then((items)=>{
                const allItemNames : string[] =[];
                for(let i=0; i<noOfItems; i++){
                    items[i].getText().then((itemName)=>{
                        allItemNames.push(itemName);
                    })
                }
                return  allItemNames;
            })            
        })        
    }

    getAllQuantitiesFromAGroupCategory(groupCategory) : promise.Promise<string[]> {
        return this.getNumberOfItemsInAGroupCategory(groupCategory).then((noOfItems)=>{
            return this.getAllQuantitiesFromQtyColumnFromAGroupCategory(groupCategory).then((itemQuantities)=>{
                const quantities : string[] =[];
                for(let i=0; i<noOfItems; i++){
                    itemQuantities[i].getText().then((itemQuantity)=>{
                        quantities.push(itemQuantity);
                    })
                }
                return  quantities;
            })            
        })
    }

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