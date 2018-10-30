import{browser, by, element, ElementFinder, promise} from 'protractor';
import { forEach } from '@angular/router/src/utils/collection';

export class DrawingsPage{
    dataTable = browser.element(by.xpath('//*[@id="gridContainer"]/div/div[5]/div/table/tbody'));
    columns = this.dataTable.all(by.tagName("td"));
    presentationDataTable: ElementFinder = browser.element(by.css('#gridContainer > div > div.dx-datagrid-rowsview.dx-datagrid-nowrap > div > table > tbody'));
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
        return await this.presentationDataTable.all(by.tagName('tr')).filter(elementFinder => elementFinder.isDisplayed()).count();
    }

    async getCellValues(): Promise<string[][]> {
        const rows: string[][] = [];
        const rowFinders: ElementFinder[] = await this.presentationDataTable
            .all(by.tagName('tr'))
            .filter(elementFinder => elementFinder.isDisplayed());

        for(let i = 0; i < rowFinders.length; i++) {
            const cellFinders: ElementFinder[] = await rowFinders[i].all(by.tagName('td'));
            const cellTexts: string[] = [];
            for(let j = 0; j < cellFinders.length; j++) {
                cellTexts.push(await cellFinders[j].getText());
            }
            rows.push(cellTexts);
        }

        return rows;
    }

    getCellValues1(): any {
        for(let row in this.rows){

        }
    }

}

