import{browser, element, by} from 'protractor';

export class DrawingsPage{
    dataTable = browser.element(by.xpath('//*[@id="gridContainer"]/div/div[5]/div/table/tbody'));
    columns = this.dataTable.all(by.tagName("td"))
    
    getDrawingPageUrl() : any {
        return browser.getCurrentUrl();
    }
}