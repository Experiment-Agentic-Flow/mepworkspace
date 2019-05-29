import { TakeoffPage } from '../pages/takeoff.page';

export function navigateToDrawingsPageFromTakeoffPage() {
    const takeoffPage = new TakeoffPage();

    takeoffPage.clickMenuButton();
    takeoffPage.clickDrawingsLink();
}


