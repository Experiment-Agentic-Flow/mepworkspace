import{browser, element, by} from 'protractor';

export class HoneycombUIPage{
    drawingsLink = browser.element(by.cssContainingText("span.dx-menu-item-text","Drawing")); 

    clickDrawingsLink(): any {
        this.drawingsLink.click();
    }

}