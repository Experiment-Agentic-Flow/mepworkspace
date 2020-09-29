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

describe('Spec01 - Add Rental Equipments Final Pricing Tests - region ' + browser.params.login.region, () => {
    const estimateName = generateUniqueName('AddRentalEquipmentFinalPricingTests');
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
                await addRentalEquipment(rentalEquipmentData.UKData3);
                break;
            case 'US':
                await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
                await navigateToCloseoutPage();
                await closeoutPage.clickRentalEquipmentTab();
                await addRentalEquipment(rentalEquipmentData.USData3);
                break;
        }
        totalEquipmentCost = await closeoutRentalEquipmentPage.getTotalEquipmentCost();
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    it('Test01 ensure rental equipment subtotal and total are correct in final pricing adding new RE data', async () => {
        await closeoutPage.clickFinalPricingTab();
        expect(await closeoutFinalPricingPage.getRentalEquipmentSubTotal()).toEqual(totalEquipmentCost);
        expect(await closeoutFinalPricingPage.getRentalEquipmentTotal()).toEqual(totalEquipmentCost);
    });

    it('Test02 ensure rental equipment subtotal and total are correct in final pricing when quantity,duration and rate are changed', async () => {
        await closeoutPage.clickRentalEquipmentTab();
        await closeoutRentalEquipmentPage.grid.enterNewVaueInMultipleGridCells(3,
            [RentalEquipmentGridColumns.Quantity, RentalEquipmentGridColumns.Duration, RentalEquipmentGridColumns.RentalRate],
            ['9', '35', '18.33']);
        totalEquipmentCost = await closeoutRentalEquipmentPage.getTotalEquipmentCost();
        await closeoutPage.clickFinalPricingTab();
        expect(await closeoutFinalPricingPage.getRentalEquipmentSubTotal()).toContain(totalEquipmentCost);
        expect(await closeoutFinalPricingPage.getRentalEquipmentTotal()).toContain(totalEquipmentCost);
    });

    it('Test03 ensure rental equipment subtotal and total are correct in final pricing with changes in adjustment after quantity,duration and rate are changed', async () => {
        await closeoutFinalPricingPage.enterRentalEquipmentAdjustment(10);
        expect(await closeoutFinalPricingPage.getRentalEquipmentSubTotal()).toEqual(totalEquipmentCost);
        switch (browser.params.login.region) {
            case 'UK':
                expect(await closeoutFinalPricingPage.getRentalEquipmentTotal()).toEqual(browser.params.login.currency +'6,700.67');       
                break;
            case 'US':
                expect(await closeoutFinalPricingPage.getRentalEquipmentTotal()).toEqual(browser.params.login.currency +'7,870.51');
                break;
        }
        await closeoutFinalPricingPage.enterRentalEquipmentAdjustment(0);
    });

    it('Test04 ensure rental equipment subtotal and total are correct in final pricing after deleting rental equipment data', async () => {
        await closeoutPage.clickRentalEquipmentTab();
        await closeoutRentalEquipmentPage.grid.deleteRow(3);
        totalEquipmentCost = await closeoutRentalEquipmentPage.getTotalEquipmentCost();
        await closeoutPage.clickFinalPricingTab();
        expect(await closeoutFinalPricingPage.getRentalEquipmentSubTotal()).toEqual(totalEquipmentCost);
        expect(await closeoutFinalPricingPage.getRentalEquipmentTotal()).toEqual(totalEquipmentCost);
    });

    it('Test05 ensure rental equipment sub-total and total in final pricing changing adjustments after deleting RE data', async () => {
        await closeoutFinalPricingPage.enterRentalEquipmentAdjustment(1);
        expect(await closeoutFinalPricingPage.getRentalEquipmentSubTotal()).toEqual(browser.params.login.currency + '0.00');
        expect(await closeoutFinalPricingPage.getRentalEquipmentTotal()).toEqual(browser.params.login.currency + '0.00');
        await closeoutFinalPricingPage.enterRentalEquipmentAdjustment(0);
    });

});