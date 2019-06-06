import { TakeoffPage } from '../pages/takeoff.page';
import { browser } from 'protractor';

export function navigateToDrawingsPageFromTakeoffPage() {
    const takeoffPage = new TakeoffPage();

    takeoffPage.clickMenuButton();
    browser.sleep(5000);
    takeoffPage.clickDrawingsLink();
}


