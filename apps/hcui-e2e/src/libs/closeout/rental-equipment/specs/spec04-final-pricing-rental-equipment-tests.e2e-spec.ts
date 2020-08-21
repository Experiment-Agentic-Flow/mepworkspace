import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { CloseoutPage } from "../../pages/closeout.page";
import { login } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { navigateToCloseoutPage } from "../../../common/utils/navigation-helper.util";
import { browser } from "protractor";
import { CloseoutRentalEquipmentPage, RentalEquipmentGridColumns, RentalEquipmentUKGridColumns, RentalEquipmentUSGridColumns } from "../pages/closeout-rental-equipment.page";
import { rentalEquipmentData } from "../test-data/rental-rquipment-grid-data";
import { CloseoutFinalPricingPage } from "../../final-pricing/pages/final-pricing.page";

describe('Spec04 - Rental Equipments Final Pricing Tests - region ' + browser.params.login.region, () => {
    const estimateName = generateUniqueName('RentalEquipmentFinalPricingTests');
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
                await closeoutRentalEquipmentPage.grid.addNewRow(rentalEquipmentData.UKData3.Description,
                    rentalEquipmentData.UKData3.Quantity,
                    rentalEquipmentData.UKData3.Duration,
                    rentalEquipmentData.UKData3.RateType,
                    rentalEquipmentData.UKData3.Rate,
                    rentalEquipmentData.UKData3.Markup);
                break;
            case 'US':
                await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
                await navigateToCloseoutPage();
                await closeoutPage.clickRentalEquipmentTab();
                await closeoutRentalEquipmentPage.grid.addNewRow(rentalEquipmentData.USData3.Description,
                    rentalEquipmentData.USData3.Quantity,
                    rentalEquipmentData.USData3.Duration,
                    rentalEquipmentData.USData3.RateType,
                    rentalEquipmentData.USData3.Rate,
                    rentalEquipmentData.USData3.Tax,
                    rentalEquipmentData.USData3.Overhead,
                    rentalEquipmentData.USData3.Markup);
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

    it('Test06 ensure rental equipment subtotal and total are correct in final pricing when adjustment is added', async () => {
        await closeoutPage.clickRentalEquipmentTab();
        switch (browser.params.login.region) {
            case 'UK':
                await closeoutRentalEquipmentPage.grid.addNewRow(rentalEquipmentData.UKData4.Description,
                    rentalEquipmentData.UKData4.Quantity,
                    rentalEquipmentData.UKData4.Duration,
                    rentalEquipmentData.UKData4.RateType,
                    rentalEquipmentData.UKData4.Rate,
                    rentalEquipmentData.UKData4.Markup);
                break;
            case 'US':
                await closeoutRentalEquipmentPage.grid.addNewRow(rentalEquipmentData.USData4.Description,
                    rentalEquipmentData.USData4.Quantity,
                    rentalEquipmentData.USData4.Duration,
                    rentalEquipmentData.USData4.RateType,
                    rentalEquipmentData.USData4.Rate,
                    rentalEquipmentData.USData4.Tax,
                    rentalEquipmentData.USData4.Overhead,
                    rentalEquipmentData.USData4.Markup);
                break;
        }
        totalEquipmentCost = await closeoutRentalEquipmentPage.getTotalEquipmentCost();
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

    it('Test07 ensure rental equipment subtotal and total are correct in final pricing when tax, overhead and markup are changed', async () => {
        await closeoutPage.clickRentalEquipmentTab();
        switch (browser.params.login.region) {
            case 'UK':
                await closeoutRentalEquipmentPage.grid.enterNewValueInGridCell(3, RentalEquipmentUKGridColumns.Markup, '25.00');
                await closeoutRentalEquipmentPage.grid.acceptNewGridValueUsingEnterKey(3, RentalEquipmentUKGridColumns.Markup);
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

    it('Test08 ensure rental equipment subtotal and total are correct in final pricing when adjustment is changed after modifying tax,overhead and markup', async () => {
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

    it('Test09 ensure rental equipment subtotal and total are correct in final pricing changing adjustment to zero', async () => {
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

    it('Test10 ensure rental equipments view link redirects to rental equipment tab', async () => {
        await closeoutFinalPricingPage.clickRentalEquipmentViewLink();
        await expect(closeoutRentalEquipmentPage.isAddRentalEquipmentButtonDisplayed()).toBeTruthy();
        await expect(closeoutRentalEquipmentPage.isGeneralExpensesButtonDisplayed()).toBeTruthy();
        await closeoutPage.clickFinalPricingTab();
    });
});