import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage } from "../../pages/priced-items.page";
import { deleteEstimate, createNewEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { browser } from "protractor";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../../../../../../apps/hcui-e2e/src/libs/estimates/pages/create-estimate-pop-up.page";
import { DrawingsPage } from "../../../../../../../../apps/hcui-e2e/src/libs/drawings/pages/drawings.page";
import { addSystems } from "../../../../../../../../apps/hcui-e2e/src/libs/systems/utils/add-system-helper.util";
import { setDrawingScale } from "../../../../../../../../apps/hcui-e2e/src/libs/takeoff/utils/set-drawing-scale-helper.util";
import { navigateToTicksheetPage, navigateToSummaryPage } from "../../../../../../../../apps/hcui-e2e/src/libs/common/utils/navigation-helper.util";
import { addTakeoffItem } from "../../../../../../../../apps/hcui-e2e/src/libs/ticksheet/utils/upload-takeoff-item-helper.util";
import { SystemsPage } from "../../../../../../../../apps/hcui-e2e/src/libs/systems/pages/systems.page";

describe('Spec16 - Ungrouped Priced Items - Summary page footer Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const systemsPage = new SystemsPage();
    const drawingsPage = new DrawingsPage();
    const drawingName = 'E1.1 - Trimble WCO';
    const estimateName = generateUniqueName('PricedItemsPageFooterTests');

    beforeAll(async (done) => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
        await drawingsPage.uploadSingleFile(drawingName);
        await drawingsPage.clickSelectSystemButton();
        await addSystems(['Chilled Water (Return)', 'Heating Hot Water (Return)']);
        await systemsPage.clickBeginTakeoffButton();
        await setDrawingScale([drawingName]);
        await navigateToTicksheetPage();
        await addTakeoffItem('Carbon Steel, Std Wt, Butt Weld-Chilled Water (Return)', ' CS 90 LR Elbow STD', '1', 17.00);
        await addTakeoffItem('Carbon Steel, Std Wt, Butt Weld-Heating Hot Water (Return)', ' CS 90 LR Elbow STD', '1', 17.00);
        await addTakeoffItem('Carbon Steel, Std Wt, Groove-Heating Hot Water (Return)','VIC 10 90 Elbow','2',2.00);
        await navigateToSummaryPage();
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    it('Test01 ensure that correct message is displayed in footer', async () => {
        await pricedItemsPage.selectRows(0, 1);
        expect(await pricedItemsPage.getFooterMessage()).toEqual('2 item(s) selected');
    });

    it('Test02 ensure that "deselect all" deselcts all selected rows', async () => {
        await pricedItemsPage.clickDeselectAll();
        expect(await pricedItemsPage.isSelectRowCheckboxSelected()).toEqual([false, false]);
    });

    it('Test03 ensure that next link on priced items page takes to closeout page', async () => {
        await pricedItemsPage.navigateToCloseout();
        expect(await browser.getCurrentUrl()).toEqual(browser.baseUrl + '/closeout');
    });
})