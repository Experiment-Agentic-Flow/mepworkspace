import{browser, element, by} from 'protractor';

export class DrawingsPage{
    
    getDrawingPageUrl() : any {
        return browser.getCurrentUrl();
    }
}