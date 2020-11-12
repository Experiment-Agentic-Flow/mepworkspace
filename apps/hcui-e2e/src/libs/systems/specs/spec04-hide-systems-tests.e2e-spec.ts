import { browser } from "protractor";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { navigateToSystemsPage, navigateToTicksheetPage } from "../../common/utils/navigation-helper.util";
import { TicksheetPage } from "../../ticksheet/pages/ticksheet.page";
import { createNewEstimate, deleteEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { login } from "../../authenticate/utils/login-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../estimates/pages/create-estimate-pop-up.page";
import { searchAndAddTakeoffItem } from "../../takeoff-ticksheet/content-search/utils/content-search.util";
import { hideSystemsTestData } from "../../systems/test-data/hide-systems-test-data";
import { addSystem } from "../../systems/utils/add-system-helper.util";
import { SystemsPage } from "../../systems/pages/systems.page";
import { DrawingsPage } from '../../drawings/pages/drawings.page';
import { SecondaryNavigationPage } from "../../common/pages/secondary-navigation.page";
import { TakeoffPage } from "../../takeoff/pages/takeoff.page";
import { GroupingDropDownList } from "../../../../src/libs/summary/pricedItems/pages/grouping-drop-down-list.page";
import { CreateNewItemPopUpPage } from "../../takeoff-ticksheet/pages/createNewItemPopUp.page";
import { CloseoutPage } from "../../closeout/pages/closeout.page";
import { CloseoutBreakdownFactoringPage } from "../../closeout/pages/closeout-breakdown-factoring.page";
import { ContentSearchPage } from "../../takeoff-ticksheet/content-search/pages/content-search.page";

describe('Spec04 - Hide Systems and picklists Tests - ' + browser.params.login.region + ' ' + browser.params.login.industry, () => {
    const estimateName = generateUniqueName('HideSystemsPicklistsTests');
    const ticksheetPage = new TicksheetPage();
    const systemsPage = new SystemsPage();
    const drawingsPage = new DrawingsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const takeoffPage = new TakeoffPage();
    const groupingDropDownList = new GroupingDropDownList();
    const createNewItemPopUpPage = new CreateNewItemPopUpPage();
    const closeoutPage = new CloseoutPage();
    const closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();
    const contentSearchPage = new ContentSearchPage();

    beforeAll(async (done) => {
        await login();
        switch (browser.params.login.region) {
            case 'UK':
                await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
                break;
            case 'CH':
                await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
                break;
            case 'US':
                await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
        }
        await drawingsPage.uploadSingleFile('E4.05 Roof Level Power Plan.pdf');
        done();
    });

    it('Test01 Ensure Systems displayed in horizontal navigation relevant to the region', async () => {
        switch (browser.params.login.region) {
            case 'UK':
            case 'CH':
                expect(await secondaryNavigationPage.systemsLink.isPresent()).toBe(false);
                break;
            case 'US':
                switch (browser.params.login.industry) {
                    case 'Electrical':
                        expect(await secondaryNavigationPage.systemsLink.isPresent()).toBe(false);
                        break;
                    case 'Mechanical':
                        expect(await secondaryNavigationPage.systemsLink.isPresent()).toBe(true);
                        break;
                }
        }
    });

    it('Test02 Ensure text displayed in Next button relevant to the region', async () => {
        switch (browser.params.login.region) {
            case 'UK':
            case 'CH':
                expect(await drawingsPage.getNextButtonTextText()).toEqual("Next: Begin Takeoff");
                break;
            case 'US':
                switch (browser.params.login.industry) {
                    case 'Electrical':
                        expect(await drawingsPage.getNextButtonTextText()).toEqual("Next: Begin Takeoff");
                        break;
                    case 'Mechanical':
                        expect(await drawingsPage.getNextButtonTextText()).toEqual("Next: Systems");
                        break;
                }
        }
    });

    it('Test03 Ensure Takeoff List column while adding items to takeoff relevant to the region', async () => {
        await secondaryNavigationPage.clickTakeoffLink();
        await takeoffPage.clickSetScaleEditorIcon();
        await takeoffPage.selectLastScaleInSetScaleDropDownList();
        await takeoffPage.clickSetScaleButton();
        await takeoffPage.clickStartTakeoffButton();
        switch (browser.params.login.region) {
            case 'UK':
                expect(await takeoffPage.getAllTakeoffColumnHeaderValues()).toEqual(['Draw', 'Catalogue Number', 'Item', 'Size', 'Quantity']);
                break;
            case 'CH':
                expect(await takeoffPage.getAllTakeoffColumnHeaderValues()).toEqual(['Draw', 'Catalogue Number', 'Item', 'Quantity']);
                break;
            case 'US':
                switch (browser.params.login.industry) {
                    case 'Electrical':
                        expect(await takeoffPage.getAllTakeoffColumnHeaderValues()).toEqual(['Draw', 'Item', 'Size', 'Quantity']);
                        break;
                    case 'Mechanical':
                        expect(await takeoffPage.getAllTakeoffColumnHeaderValues()).toEqual(['Draw', 'Takeoff List', 'Item', 'Size', 'Quantity']);
                        break;
                }
        }
    });

    it('Test04 Ensure ability to add items to takeoff with/without systems and displayed takeoff/audit list relevant to the region', async () => {
        switch (browser.params.login.region) {
            case 'UK':
                await searchAndAddTakeoffItem(hideSystemsTestData.ukItems.searchKey, 0);
                await ticksheetPage.enterQuantity(hideSystemsTestData.ukItems.quantity);
                expect(await takeoffPage.getAllValuesForATakeoffItem(0)).toEqual([' ',
                    hideSystemsTestData.ukItems.catalogNumber,
                    hideSystemsTestData.ukItems.itemName,
                    hideSystemsTestData.ukItems.size,
                    hideSystemsTestData.ukItems.validateQuantity]);
                break;
            case 'CH':
                await searchAndAddTakeoffItem(hideSystemsTestData.swissItems.searchKey, 0);
                await ticksheetPage.enterQuantity(hideSystemsTestData.swissItems.quantity);
                expect(await takeoffPage.getAllValuesForATakeoffItem(0)).toEqual([' ',
                    hideSystemsTestData.swissItems.catalogNumber,
                    hideSystemsTestData.swissItems.itemName,
                    hideSystemsTestData.swissItems.validateQuantity]);
                break;
            case 'US':
                switch (browser.params.login.industry) {
                    case 'Electrical':
                        await searchAndAddTakeoffItem(hideSystemsTestData.usElectricalItems.searchKey, 0);
                        await ticksheetPage.enterQuantity(hideSystemsTestData.usElectricalItems.quantity);
                        expect(await takeoffPage.getAllValuesForATakeoffItem(0)).toEqual([' ',
                            hideSystemsTestData.usElectricalItems.itemName,
                            hideSystemsTestData.usElectricalItems.size,
                            hideSystemsTestData.usElectricalItems.validateQuantity]);
                        break;
                    case 'Mechanical':
                        await navigateToSystemsPage();
                        await addSystem(hideSystemsTestData.usMechanicalItems.system);
                        await systemsPage.clickBeginTakeoffButton();
                        await ticksheetPage.clickStartTakeoffButton();
                        await ticksheetPage.selectTakeoffListItem(hideSystemsTestData.usMechanicalItems.picklistItem);
                        await searchAndAddTakeoffItem(hideSystemsTestData.usMechanicalItems.searchKey, 1);
                        await ticksheetPage.selectSize(hideSystemsTestData.usMechanicalItems.size);
                        await ticksheetPage.enterQuantity(hideSystemsTestData.usMechanicalItems.quantity);
                        expect(await takeoffPage.getAllValuesForATakeoffItem(0)).toEqual([' ',
                            hideSystemsTestData.usMechanicalItems.picklist,
                            hideSystemsTestData.usMechanicalItems.itemName,
                            hideSystemsTestData.usMechanicalItems.size,
                            hideSystemsTestData.usMechanicalItems.validateQuantity]);
                        break;
                }
        }
    });

    it('Test05 Ensure Choose Takeoff List dropdown displayed relevent to the region', async () => {
        await takeoffPage.clickStartTakeoffButton();
        await ticksheetPage.openContentSearchPopUp();
        await contentSearchPage.clickCreateNewItemButton();
        switch (browser.params.login.region) {
            case 'UK':
            case 'CH':
                expect(createNewItemPopUpPage.isChooseTakeoffListDropDown()).toBe(false);
                break;
            case 'US':
                switch (browser.params.login.industry) {
                    case 'Electrical':
                        expect(createNewItemPopUpPage.isChooseTakeoffListDropDown()).toBe(false);
                        break;
                    case 'Mechanical':
                        expect(createNewItemPopUpPage.isChooseTakeoffListDropDown()).toBe(true);
                        break;
                }
        }
        await createNewItemPopUpPage.clickCancelCreateNewItemButton();
    });

    it('Test06 Ensure only specific groupings are displayed in Summary screen relevant to the region', async () => {
        await ticksheetPage.clickNextSummaryButton();
        await groupingDropDownList.clickGroupSelectBox(0);
        switch (browser.params.login.region) {
            case 'UK':
                expect(await groupingDropDownList.getAllGroupByColumnElementsInDropDownList(0).count()).toEqual(5);
                expect(await groupingDropDownList.getAllGroupByColumnNamesDisplayedInDropDownList(0)).toEqual(['Drawing', 'Item Type', 'Manufacturer', 'Supplier', 'Quote']);
                break;
            case 'CH':
                expect(await groupingDropDownList.getAllGroupByColumnElementsInDropDownList(0).count()).toEqual(4);
                expect(await groupingDropDownList.getAllGroupByColumnNamesDisplayedInDropDownList(0)).toEqual(['Drawing', 'Manufacturer', 'Supplier', 'Quote']);
                break;
            case 'US':
                switch (browser.params.login.industry) {
                    case 'Electrical':
                        expect(await groupingDropDownList.getAllGroupByColumnElementsInDropDownList(0).count()).toEqual(6);
                        expect(await groupingDropDownList.getAllGroupByColumnNamesDisplayedInDropDownList(0)).toEqual(['Drawing', 'Material', 'Item Type', 'Manufacturer', 'Supplier', 'Quote']);
                        break;
                    case 'Mechanical':
                        expect(await groupingDropDownList.getAllGroupByColumnElementsInDropDownList(0).count()).toEqual(7);
                        expect(await groupingDropDownList.getAllGroupByColumnNamesDisplayedInDropDownList(0)).toEqual(['Drawing', 'System', 'Material', 'Item Type', 'Manufacturer', 'Supplier', 'Quote']);
                        break;
                }
        }
    });

    it('Test07 Ensure system breakdown option in Breakdown Factoring relevant to the region', async () => {
        await secondaryNavigationPage.clickCloseoutLink();
        await closeoutPage.clickBreakdownFactoringStartButton();
        await closeoutBreakdownFactoringPage.clickAddABreakdownButton();
        switch (browser.params.login.region) {
            case 'UK':
            case 'CH':
                expect(await closeoutBreakdownFactoringPage.getAllBreakDownOptionsDisplayedInDropDownList()).toEqual(['Drawing']);
                break;
            case 'US':
                switch (browser.params.login.industry) {
                    case 'Electrical':
                        expect(await closeoutBreakdownFactoringPage.getAllBreakDownOptionsDisplayedInDropDownList()).toEqual(['Drawing']);
                        break;
                    case 'Mechanical':
                        expect(await closeoutBreakdownFactoringPage.getAllBreakDownOptionsDisplayedInDropDownList()).toEqual(['System', 'Drawing']);
                        break;
                }
        }
    });

    it('Test08 Ensure Takeoff List column and displayed takeoff/audit lists in detailed view relevant to the region', async () => {
        await secondaryNavigationPage.clickTakeoffLink();
        let windowHandles = await takeoffPage.clickDetailedViewLink();
        switch (browser.params.login.region) {
            case 'UK':
                expect(await ticksheetPage.getAllTakeoffColumnHeaderValues()).toEqual(['Draw', 'Catalogue Number', 'Item', 'Size', 'Quantity', 'Price (£)', 'Discount Multiplier', 'Net Price (£)', 'Price / Labour Unit', 'Labour (Hrs)', 'Total Price (£)', 'Total Labour (Hrs)']);
                expect(await ticksheetPage.getAllValuesForATakeoffItem(0)).toEqual([' ',
                    hideSystemsTestData.ukItems.catalogNumber,
                    hideSystemsTestData.ukItems.itemName,
                    hideSystemsTestData.ukItems.size,
                    hideSystemsTestData.ukItems.validateQuantity,
                    hideSystemsTestData.ukItems.price,
                    hideSystemsTestData.ukItems.discountMultiplier,
                    hideSystemsTestData.ukItems.netPrice,
                    hideSystemsTestData.ukItems.priceLaborUnit,
                    hideSystemsTestData.ukItems.labourHrs,
                    hideSystemsTestData.ukItems.totalPrice,
                    hideSystemsTestData.ukItems.totalLabourHrs]);
                break;
            case 'CH':
                expect(await ticksheetPage.getAllTakeoffColumnHeaderValues()).toEqual(['Draw', 'Catalogue Number', 'Item', 'Quantity', 'Price (CHF)', 'Discount Multiplier', 'Net Price (CHF)', 'Price / Labour Unit', 'Labour (Hrs)', 'Total Price (CHF)', 'Total Labour (Hrs)']);
                expect(await ticksheetPage.getAllValuesForATakeoffItem(0)).toEqual([' ',
                    hideSystemsTestData.swissItems.catalogNumber,
                    hideSystemsTestData.swissItems.itemName,
                    hideSystemsTestData.swissItems.validateQuantity,
                    hideSystemsTestData.swissItems.price,
                    hideSystemsTestData.swissItems.discountMultiplier,
                    hideSystemsTestData.swissItems.netPrice,
                    hideSystemsTestData.swissItems.priceLaborUnit,
                    hideSystemsTestData.swissItems.labourHrs,
                    hideSystemsTestData.swissItems.totalPrice,
                    hideSystemsTestData.swissItems.totalLabourHrs]);
                break;
            case 'US':
                switch (browser.params.login.industry) {
                    case 'Electrical':
                        expect(await ticksheetPage.getAllTakeoffColumnHeaderValues()).toEqual(['Draw', 'Item', 'Size', 'Quantity', 'Price ($)', 'Discount Multiplier', 'Net Price ($)', 'Price / Labor Unit', 'Labor (Hrs)', 'Total Price ($)', 'Total Labor (Hrs)']);
                        expect(await ticksheetPage.getAllValuesForATakeoffItem(0)).toEqual([' ',
                            hideSystemsTestData.usElectricalItems.itemName,
                            hideSystemsTestData.usElectricalItems.size,
                            hideSystemsTestData.usElectricalItems.validateQuantity,
                            hideSystemsTestData.usElectricalItems.price,
                            hideSystemsTestData.usElectricalItems.discountMultiplier,
                            hideSystemsTestData.usElectricalItems.netPrice,
                            hideSystemsTestData.usElectricalItems.priceLaborUnit,
                            hideSystemsTestData.usElectricalItems.labourHrs,
                            hideSystemsTestData.usElectricalItems.totalPrice,
                            hideSystemsTestData.usElectricalItems.totalLabourHrs]);
                        break;
                    case 'Mechanical':
                        expect(await ticksheetPage.getAllTakeoffColumnHeaderValues()).toEqual(['Draw', 'Takeoff List', 'Item', 'Size', 'Quantity', 'Price ($)', 'Discount Multiplier', 'Net Price ($)', 'Price per', 'Labor (Hrs)', 'Total Price ($)', 'Total Labor (Hrs)']);
                        expect(await ticksheetPage.getAllValuesForATakeoffItem(0)).toEqual([' ',
                            hideSystemsTestData.usMechanicalItems.picklist,
                            hideSystemsTestData.usMechanicalItems.itemName,
                            hideSystemsTestData.usMechanicalItems.size,
                            hideSystemsTestData.usMechanicalItems.validateQuantity,
                            hideSystemsTestData.usMechanicalItems.price,
                            hideSystemsTestData.usMechanicalItems.discountMultiplier,
                            hideSystemsTestData.usMechanicalItems.netPrice,
                            hideSystemsTestData.usMechanicalItems.priceLaborUnit,
                            hideSystemsTestData.usMechanicalItems.labourHrs,
                            hideSystemsTestData.usMechanicalItems.totalPrice,
                            hideSystemsTestData.usMechanicalItems.totalLabourHrs]);
                        break;
                }
        }
        await browser.close();
        await browser.switchTo().window(windowHandles[0]);
    });

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    });
});





