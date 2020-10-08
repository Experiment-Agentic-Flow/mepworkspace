import { login } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage } from "../../pages/priced-items.page";
import { deleteEstimate, createNewEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { browser } from "protractor";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../../../../../../apps/hcui-e2e/src/libs/estimates/pages/create-estimate-pop-up.page";
import { DrawingsPage } from "../../../../../../../../apps/hcui-e2e/src/libs/drawings/pages/drawings.page";
import { addSystems } from "../../../../../../../../apps/hcui-e2e/src/libs/systems/utils/add-system-helper.util";
import { setDrawingScale } from "../../../../../../../../apps/hcui-e2e/src/libs/takeoff/utils/set-drawing-scale-helper.util";
import { navigateToTicksheetPage, navigateToSummaryPage } from "../../../../../../../../apps/hcui-e2e/src/libs/common/utils/navigation-helper.util";
import { addMultipleTakeoffItems } from "../../../../../../../../apps/hcui-e2e/src/libs/ticksheet/utils/upload-takeoff-item-helper.util";
import { SystemsPage } from "../../../../../../../../apps/hcui-e2e/src/libs/systems/pages/systems.page";
import { EstimateSetupPage } from "../../../../../../../../apps/hcui-e2e/src/libs/estimate-setup/pages/estimate-setup.page";
import { SecondaryNavigationPage } from "../../../../../../../../apps/hcui-e2e/src/libs/common/pages/secondary-navigation.page";
const takeoffItems = [
    {
        takeoffListItem: 'Carbon Steel, Std Wt, Butt Weld-Heating Hot Water (Return)',
        itemDescription: 'CS 90 LR Elbow STD',
        size: '1',
        quantity: 17.00,
    },
    {
        takeoffListItem: 'Carbon Steel, Std Wt, Groove-Heating Hot Water (Return)',
        itemDescription: 'VIC 10 90 Elbow',
        size: '2',
        quantity: 2.00,
    },
    {
        takeoffListItem: 'Carbon Steel, Std Wt, Butt Weld-Heating Hot Water (Return)',
        itemDescription: 'CS 90 LR Elbow STD',
        size: '1',
        quantity: 17.00,
    },
]

describe('Spec16 - Ungrouped Priced Items - Summary page footer Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const systemsPage = new SystemsPage();
    const drawingsPage = new DrawingsPage();
    const estimateSetupPage = new EstimateSetupPage();
    const drawingName = 'E1.1 - Trimble WCO';
    const estimateName = generateUniqueName('PricedItemsPageFooterTests');
    const secondaryNavigationPage = new SecondaryNavigationPage();

    beforeAll(async (done) => {
        await login();
        await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
        await drawingsPage.uploadSingleFile(drawingName);
        await secondaryNavigationPage.clickSystemsLink();
        await addSystems(['Heating Hot Water (Return)']);
        await systemsPage.clickBeginTakeoffButton();
        await setDrawingScale([drawingName]);
        await navigateToTicksheetPage();
        await addMultipleTakeoffItems(takeoffItems);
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