import { TakeoffPage } from '../pages/takeoff.page';
import { browser } from 'protractor';

export async function navigateToDrawingsPageFromTakeoffPage() {
    const takeoffPage = new TakeoffPage();

    await takeoffPage.clickMenuButton();
    await takeoffPage.clickDrawingsLink();
}


