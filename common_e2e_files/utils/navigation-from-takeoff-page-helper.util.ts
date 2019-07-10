import { TakeoffPage } from '../../common_e2e_files/pages/takeoff/takeoff.page';

export function navigateToDrawingsPageFromTakeoffPage() {
    const takeoffPage = new TakeoffPage();

    takeoffPage.clickDropDownChevron();
    takeoffPage.clickDrawingsLink();
}


