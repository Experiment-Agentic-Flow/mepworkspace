import { login } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage } from "../../pages/priced-items.page";
import { deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { browser } from "protractor";

describe('Spec15 - Ungrouped Priced Items - Apply discount multiplier pop up UI Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const estimatesPage = new EstimatesPage();
    const fileName = 'E1.1 - Trimble WCO';
    const estimateName = generateUniqueName('PricedItemsApplyDiscountMultiplierPopUpTests');
    const dataArray = [
        {
            id: '0',
            fittingEntryId: "291",
            systemName: 'Chilled Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: 'WeldBend',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '1',
            quantity: 34,
            unitPrice: 2999.99,
            discountMultiplier: 1.000,
            unitLabor: 1.027,
            netPrice: 2999.99,
            catalog:'e2e'
        },
        {
            id: '1',
            fittingEntryId: "291",
            systemName: 'Heating Hot Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: 'WeldBend',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '1',
            quantity: 129,
            unitPrice: 2999.99,
            unitLabor: 1.027,
            discountMultiplier: 1.000,
            netPrice: 2999.99,
            catalog:'e2e'
        },
        {
            id: '2',
            fittingEntryId: "292",
            systemName: 'Heating Hot Water (Return)',
            materialName: 'Carbon Steel',
            manufacturerName: 'WeldBend',
            itemType: 'Elbow',
            itemName: 'CS 90 3D-LR Elbow STD',
            sizeId: '4',
            quantity: 129,
            unitPrice: 4589.99,
            unitLabor: 2.333,
            discountMultiplier: 1.000,
            netPrice: 4589.99,
            catalog:'e2e'
        },
    ]

    beforeAll(async (done) => {
        await login();
        await seeder.setEstimateUpAndUploadTakeoff(estimateName, [fileName], [dataArray]);
        await browser.refresh();
        await takeoffPage.navigateToSummaryPage();
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    it('Test01 ensure that a dialogue is displayed when clicked on Apply Discount Multiplier button', async () => {
        await pricedItemsPage.selectRows(1);
        await pricedItemsPage.clickApplyDiscountMultiplierButton();
        await expect(await pricedItemsPage.isChangeDiscountMultiplierPopUpDisplayed()).toBeTruthy();
        await pricedItemsPage.cancelChangesToDiscountMultiplier();
    })

    it('Test02 ensure that title of pop up dialogue is correct', async () => {
        await pricedItemsPage.clickApplyDiscountMultiplierButton();

        expect(await pricedItemsPage.getChangeDiscountMultiplierPopTitle()).toEqual('Change discount multiplier');
        await pricedItemsPage.cancelChangesToDiscountMultiplier();
    })

    it('Test03 ensure that default value of discount multiplier is 1.0', async () => {
        await pricedItemsPage.clickApplyDiscountMultiplierButton();
        expect(await pricedItemsPage.getTextDisplayedInDiscountMultiplierInputBox()).toEqual('1.000');
    })
})