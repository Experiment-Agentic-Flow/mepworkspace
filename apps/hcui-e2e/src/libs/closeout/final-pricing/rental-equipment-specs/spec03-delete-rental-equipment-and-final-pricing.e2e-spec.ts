import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { CloseoutPage } from "../../pages/closeout.page";
import { login } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { navigateToCloseoutPage } from "../../../common/utils/navigation-helper.util";
import { browser } from "protractor";
import { CloseoutRentalEquipmentPage, RentalEquipmentGridColumns, RentalEquipmentUKGridColumns, RentalEquipmentUSGridColumns } from "../../../closeout/rental-equipment/pages/closeout-rental-equipment.page";
import { rentalEquipmentData } from "../../../closeout/rental-equipment/test-data/rental-rquipment-grid-data";
import { CloseoutFinalPricingPage } from "../../final-pricing/pages/final-pricing.page";
import { protractor } from "protractor/built/ptor";
import { addRentalEquipment } from "../../../closeout/rental-equipment/utils/add-rental-equipment-helper.util";

describe('Spec03 - Delete Rental Equipments Final Pricing Tests - region ' + browser.params.login.region, () => {
    const estimateName = generateUniqueName('DeleteRentalEquipmentFinalPricingTests');
    const closeoutPage = new CloseoutPage();
    const closeoutRentalEquipmentPage = new CloseoutRentalEquipmentPage();
    const closeoutFinalPricingPage = new CloseoutFinalPricingPage();
    let totalEquipmentCost;

    beforeAll(async (done) => {
        await login();
        switch (browser.params.login.region) {
            case 'UK':
                await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
                await navigateToCloseoutPage();
                await closeoutPage.clickRentalEquipmentTab();
                await addRentalEquipment(rentalEquipmentData.UKData4);
                break;
            case 'US':
                await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
                await navigateToCloseoutPage();
                await closeoutPage.clickRentalEquipmentTab();
                await addRentalEquipment(rentalEquipmentData.USData4);
                break;
        }
        totalEquipmentCost = await closeoutRentalEquipmentPage.getTotalEquipmentCost();
        await closeoutPage.clickFinalPricingTab();
        await closeoutFinalPricingPage.enterRentalEquipmentAdjustment(10);
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    it('Test01 ensure rental equipment subtotal and total are correct in final pricing deleting adjustment', async () => {
        await closeoutPage.clickRentalEquipmentTab();
        await closeoutPage.clickFinalPricingTab();
        await closeoutFinalPricingPage.enterRentalEquipmentAdjustment(0);
        switch (browser.params.login.region) {
            case 'UK':
                expect(await closeoutFinalPricingPage.getRentalEquipmentSubTotal()).toEqual(totalEquipmentCost);
                expect(await closeoutFinalPricingPage.getRentalEquipmentTotal()).toEqual(totalEquipmentCost);
                break;
            case 'US':
                expect(await closeoutFinalPricingPage.getRentalEquipmentSubTotal()).toEqual(totalEquipmentCost);
                expect(await closeoutFinalPricingPage.getRentalEquipmentTotal()).toEqual(totalEquipmentCost);
                break;
        }
    });

    it('Test02 ensure rental equipments view link redirects to rental equipment tab', async () => {
        await closeoutFinalPricingPage.clickRentalEquipmentViewLink();
        await expect(closeoutRentalEquipmentPage.isAddRentalEquipmentButtonDisplayed()).toBeTruthy();
        await expect(closeoutRentalEquipmentPage.isGeneralExpensesButtonDisplayed()).toBeTruthy();
        await closeoutPage.clickFinalPricingTab();
    });
});