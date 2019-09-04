import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteAllEstimates, deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { browser } from "protractor";
import { deleteLocalStorageGridUserStateKey } from "../../utils/local-storage-helper.util";

describe('Ungrouped Priced Items - Apply discount multiplier pop up UI Tests', () => {
    const pricedItemsPage = new PricedItemsPage();
    const takeoffPage = new TakeoffPage();
    const seeder = new SeedDataUtils();
    const estimatesPage = new EstimatesPage();
    const fileName = 'E1.1 - Trimble WCO';
    const estimateName = generateUniqueName('PricedItemsApplyDiscountMultiplierPopUpTests');
    const dataArray = [
        {
            id: '0',
            fittingEntryId: "1",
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
            netPrice: 2999.99
        },
        {
            id: '1',
            fittingEntryId: "1",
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
            netPrice: 2999.99
        },
        {
            id: '2',
            fittingEntryId: "1",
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
            netPrice: 4589.99
        },
    ]

    beforeAll(async (done) => {
        await seeder.login(browser.params.seedLogin.username, browser.params.seedLogin.password);
        await seeder.chooseCustomer(browser.params.seedLogin.customerId);
        await seeder.seedData(
            estimateName,
            '0000001',
            fileName,
            dataArray);

        await loginIfUserIsNotAlreadyLoggedIn();
        await browser.refresh();
        await browser.executeScript(deleteLocalStorageGridUserStateKey);
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickSummaryLink();
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    it('Test01 - ensure that a dialogue is displayed when clicked on Apply Discount Multiplier button', async () => {
        await pricedItemsPage.selectRows(1);
        await pricedItemsPage.applyDiscountMultiplierButton.click();
        const isDispalyed = await pricedItemsPage.changeDiscountMultiplierPopUpTitle.isDisplayed()
        await expect(isDispalyed).toBeTruthy();
        await pricedItemsPage.cancelChangesToDiscountMultiplier();
    })

    it('Test02 - ensure that title of pop up dialogue is correct', async () => {
        await pricedItemsPage.applyDiscountMultiplierButton.click();

        expect(pricedItemsPage.changeDiscountMultiplierPopUpTitle.getText()).toEqual('Change discount multiplier');
        await pricedItemsPage.cancelChangesToDiscountMultiplier();
    })

    it('Test03 - ensure that default value of discount multiplier is 1.0', async () => {
        await pricedItemsPage.applyDiscountMultiplierButton.click();
        expect(pricedItemsPage.getTextDisplayedInDiscountMultiplierInputBox()).toEqual('1.000');
    })
})