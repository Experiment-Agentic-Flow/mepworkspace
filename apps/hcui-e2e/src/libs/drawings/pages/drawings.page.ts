import{browser, element, by} from 'protractor';

export class DrawingsPage{
    dataTable = browser.element(by.xpath('//*[@id="gridContainer"]/div/div[5]/div/table/tbody'));
    columns = this.dataTable.all(by.tagName("td"));
    browseFilesButton = browser.element(by.css('    body > div > mep-root > div.h-100 > hcworkspace-drawing > mep-file-upload > dx-file-uploader > div > div > div > div.dx-fileuploader-input-wrapper > div.dx-fileuploader-button.dx-button.dx-button-normal.dx-widget.dx-button-has-text'));
    pageHeader = browser.element(by.className('dx-fileuploader-input-container'));
   
    getDrawingPageUrl() : any {
        return browser.getCurrentUrl();
    }

    clickBrowseFiles(): any {
        this.browseFilesButton.click();
    }
}