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

describe('Spec02 - Edit Rental Equipments Final Pricing Tests - region ' + browser.params.login.region, () => {
    const estimateName = generateUniqueName('EditRentalEquipmentFinalPricingTests');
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
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    it('Test01 ensure rental equipment subtotal and total are correct in final pricing when adjustment is changed', async () => {
        await closeoutPage.clickFinalPricingTab();
        await closeoutFinalPricingPage.enterRentalEquipmentAdjustment(5);
        expect(await closeoutFinalPricingPage.getRentalEquipmentSubTotal()).toEqual(totalEquipmentCost);
        switch (browser.params.login.region) {
            case 'UK':
                expect(await closeoutFinalPricingPage.getRentalEquipmentTotal()).toEqual(browser.params.login.currency + '6,930.00');
                break;
            case 'US':
                expect(await closeoutFinalPricingPage.getRentalEquipmentTotal()).toEqual(browser.params.login.currency + '8,227.30');
                break;
        }
    });

    it('Test02 ensure rental equipment subtotal and total are correct in final pricing when tax, overhead and markup are changed', async () => {
        await closeoutPage.clickRentalEquipmentTab();
        switch (browser.params.login.region) {
            case 'UK':
                await closeoutRentalEquipmentPage.grid.enterNewValueInGridCell(3, RentalEquipmentUKGridColumns.Markup, '25.00', protractor.Key.ENTER);
                totalEquipmentCost = await closeoutRentalEquipmentPage.getTotalEquipmentCost();
                await closeoutPage.clickFinalPricingTab();
                expect(await closeoutFinalPricingPage.getRentalEquipmentSubTotal()).toEqual(totalEquipmentCost);
                expect(await closeoutFinalPricingPage.getRentalEquipmentTotal()).toEqual(browser.params.login.currency + '7,875.00');
                break;
            case 'US':
                await closeoutRentalEquipmentPage.grid.enterNewVaueInMultipleGridCells(3,
                    [RentalEquipmentUSGridColumns.Tax, RentalEquipmentUSGridColumns.Overhead, RentalEquipmentUSGridColumns.Markup],
                    ['7.00', '15.00', '25.00']);
                totalEquipmentCost = await closeoutRentalEquipmentPage.getTotalEquipmentCost();
                await closeoutPage.clickFinalPricingTab();
                expect(await closeoutFinalPricingPage.getRentalEquipmentSubTotal()).toEqual(totalEquipmentCost);
                expect(await closeoutFinalPricingPage.getRentalEquipmentTotal()).toEqual(browser.params.login.currency + '9,690.19');
        }
    });

    it('Test03 ensure rental equipment subtotal and total are correct in final pricing when adjustment is changed after modifying tax,overhead and markup', async () => {
        await closeoutFinalPricingPage.enterRentalEquipmentAdjustment(10);
        switch (browser.params.login.region) {
            case 'UK':
                expect(await closeoutFinalPricingPage.getRentalEquipmentSubTotal()).toEqual(totalEquipmentCost);
                expect(await closeoutFinalPricingPage.getRentalEquipmentTotal()).toEqual(browser.params.login.currency + '8,250.00');
                break;
            case 'US':
                expect(await closeoutFinalPricingPage.getRentalEquipmentSubTotal()).toEqual(totalEquipmentCost);
                expect(await closeoutFinalPricingPage.getRentalEquipmentTotal()).toEqual(browser.params.login.currency + '10,151.63');
                break;
        }
    });
});