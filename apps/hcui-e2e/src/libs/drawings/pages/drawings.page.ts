import{browser, by, element, ElementFinder} from 'protractor';
import { forEach } from '@angular/router/src/utils/collection';

export class DrawingsPage{ a : ElementFinder
    dataTable = browser.element(by.xpath('//*[@id="gridContainer"]/div/div[5]/div/table/tbody'));
    columns = this.dataTable.all(by.tagName("td"));
    presentationDataTable = browser.element(by.css('#gridContainer > div > div.dx-datagrid-rowsview.dx-datagrid-nowrap > div > table > tbody'));
    rows = this.presentationDataTable.all(by.tagName("tr")); 
    //firstRow =  this.presentationDataTable.all(by.tagName("tr")).first();
    //firstRowValues = this.firstRow.all(by.tagName("td"));
    firstRow = this.rows.all(by.xpath('./aria-rowindex=1'));
    //visibleRows = this.getVisibleRows();
    rowValues = this.presentationDataTable.all(by.tagName("tr")).all(by.tagName("td"));
    browseFilesButton = browser.element(by.css('body > div > mep-root > div.h-100 > mep-drawing > mep-file-upload > dx-file-uploader > div > div > div > div.dx-fileuploader-input-wrapper > div.dx-fileuploader-button.dx-button.dx-button-normal.dx-widget.dx-button-has-text'));
    pageHeader = browser.element(by.className('dx-fileuploader-input-container'));
    uploadedFileDetails = browser.element(by.css('body > div > mep-root > div.h-100 > mep-drawing > mep-file-upload > dx-file-uploader > div > div > div > div.dx-fileuploader-files-container > div > div.dx-fileuploader-file'));

    getDrawingPageUrl() : any {
        return browser.getCurrentUrl();
    }

    clickBrowseFiles(): any {
        this.browseFilesButton.click();
    }

    getFileDetails() : any {
        return this.uploadedFileDetails.getText();
    }

    getRowValues() : any {
        this.presentationDataTable.all(by.tagName("tr")).each((row)=>{
           let rowValues = row.all(by.tagName("td"));
           return rowValues;
        });
    }   
    
    async getVisibleRowsCount() {
        var visibleRowsCount = this.presentationDataTable.all(by.tagName("tr")).count().then((allRowsCount,visibleRowsC =0)=>{ 
            console.log(visibleRowsC);
            for(var row =1; row < allRowsCount; row++){
                let rows = this.presentationDataTable.all(by.tagName("tr"));
                if(rows.get(row).isDisplayed()){
                    browser.sleep(1000);
                    visibleRowsC = visibleRowsC+1;
                }
                console.log(visibleRowsC);
            }
        return visibleRowsC;
        }); 
        return await visibleRowsCount;
    }

    getCellValues() : any {
        var cellValues = this.getVisibleRowsCount().then((rows_count) => {
            let cellV = ()=>{
                for(var row =1; row <  rows_count; row++ ){
                    for(var column =1; column < 7; column++){
                        let columns = this.rows.get(row).all(by.tagName("td"));
                        return {
                            row : row,
                            column : column,
                            cellValue : columns.get(column).getText(),
                            }
                        }
                };
            }
            return cellV;
        });
        return cellValues;
    }

    getCellValues1(): any {
        for(let row in this.rows){

        }
    }

}

