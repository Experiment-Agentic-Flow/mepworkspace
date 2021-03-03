import { browser } from "protractor";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { navigateToSystemsPage, navigateToTicksheetPage } from "../../../common/utils/navigation-helper.util";
import { TicksheetPage } from "../../../ticksheet/pages/ticksheet.page";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { login } from "../../../authenticate/utils/login-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { searchAndAddTakeoffItem } from "../utils/content-search.util";
import { HoneycombIndexPage } from "../../../../../src/app/pages/honeycomb-index.page";
import { contentSearchTestData } from "../test-data/content-search-test-data";
import { addSystem } from "../../../systems/utils/add-system-helper.util";
import { SystemsPage } from "../../../systems/pages/systems.page";
import { CompanysettingsPage } from "../../../company-settings/pages/company-settings.page";

describe('Spec02 - Add searched items to takeoff tests - ' + browser.params.login.region + ' ' + browser.params.login.industry, () => {
    const estimateName = generateUniqueName('AddSearchedItemsToTakeoffTests');
    const ticksheetPage = new TicksheetPage();
    const honeycombIndexPage = new HoneycombIndexPage();
    const companysettingsPage = new CompanysettingsPage();
    const systemsPage = new SystemsPage();

    beforeAll(async (done) => {
        await login();
        switch (browser.params.login.region) {
            case 'UK':
                await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
                await navigateToTicksheetPage();
                break;
            case 'CH':
                await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
                await navigateToTicksheetPage();
                break;
            case 'US':
                await honeycombIndexPage.clickSettingsCog();
                await honeycombIndexPage.clickCompanySettingsMenuLink();
                await companysettingsPage.selectIndusrty(browser.params.login.industry);
                await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
        }
        done();
    })

    afterAll(async (done) => {
        await honeycombIndexPage.clickSettingsCog();
        await honeycombIndexPage.clickCompanySettingsMenuLink();
        await companysettingsPage.selectIndusrty('Mechanical');
        await deleteEstimate(estimateName);
        done();
    })

    switch (browser.params.login.region) {
        case 'UK':
            it('Test01 ensure that selected search item can be added to takeoff', async () => {
                await ticksheetPage.clickStartTakeoffButton();
                await searchAndAddTakeoffItem(contentSearchTestData.ContentSearchData1.searchKey, 0);
                await ticksheetPage.enterQuantity(contentSearchTestData.ContentSearchData1.quantity);
                expect(await ticksheetPage.getAllValuesForATakeoffItem(0)).toEqual([
                    contentSearchTestData.ContentSearchData1.searchKey,
                    contentSearchTestData.ContentSearchData1.itemName,
                    contentSearchTestData.ContentSearchData1.size,
                    contentSearchTestData.ContentSearchData1.validateQuantity,
                    contentSearchTestData.ContentSearchData1.price,
                    contentSearchTestData.ContentSearchData1.discountMultiplier,
                    contentSearchTestData.ContentSearchData1.netPrice,
                    contentSearchTestData.ContentSearchData1.pricePer,
                    contentSearchTestData.ContentSearchData1.labourHrs,
                    contentSearchTestData.ContentSearchData1.totalPrice,
                    contentSearchTestData.ContentSearchData1.totalLabourHrs]);
            })

            it('Test02 ensure that selected and items which are added to takeoff are available for selection in items drop down list', async () => {
                await ticksheetPage.clickStartTakeoffButton();
                await searchAndAddTakeoffItem(contentSearchTestData.ContentSearchData2.searchKey, 0);
                await searchAndAddTakeoffItem(contentSearchTestData.ContentSearchData3.searchKey, 0);
                await ticksheetPage.clickNextSummaryButton();
                await navigateToTicksheetPage();
                await ticksheetPage.clickStartTakeoffButton();
                await ticksheetPage.clickItemSelectCell();
                expect(await ticksheetPage.getAllItemsInDropDownList()).toEqual(jasmine.arrayContaining(
                    [contentSearchTestData.ContentSearchData1.itemName, contentSearchTestData.ContentSearchData2.itemName]));
            })
            break;

        case 'CH':
            it('Test01 ensure that selected search item can be added to takeoff', async () => {
                await ticksheetPage.clickStartTakeoffButton();
                await searchAndAddTakeoffItem('18356', 1);
                await ticksheetPage.enterQuantity(100);
                expect(await ticksheetPage.getAllValuesForATakeoffItem(0)).toEqual(['18356', 'memonic 3 radio net - Komm.-einheit mit GPRS Modem für Ablesedaten der ista-radio-net-3-Endgeräte',
                    '100.00', '350.00', '1.000', '350.00', '1', '0.000', '35’000.00', '0.000']);    
            })

            it('Test02 ensure that selected and items which are added to takeoff are available for selection in items drop down list', async () => {
                await ticksheetPage.clickStartTakeoffButton();
                await searchAndAddTakeoffItem('414.060.181', 1);
                await searchAndAddTakeoffItem('39995', 1);
                await ticksheetPage.clickNextSummaryButton();
                await navigateToTicksheetPage();
                await ticksheetPage.clickStartTakeoffButton();
                await browser.sleep(5000);
                await ticksheetPage.clickItemSelectCell();
                expect(await ticksheetPage.getAllItemsInDropDownList()).toContain('Presskabelschuh DIN Flury PKCU 501, Cu verzinnt, 50mm2, Bohrung D. 17mm');
                expect(await ticksheetPage.getAllItemsInDropDownList()).toContain('ista Montageblock duo eco für optimale UP- Montage von Absperrventilen und Wasserzähler');
                expect(await ticksheetPage.getAllItemsInDropDownList()).toContain('memonic 3 radio net - Komm.-einheit mit GPRS Modem für Ablesedaten der ista-radio-net-3-Endgeräte');
            })
            break;

        case 'US':
            switch (browser.params.login.industry) {
                case 'Electrical':
                    it('Test01 ensure that selected search item can be added to takeoff', async () => {
                        await navigateToTicksheetPage();
                        await ticksheetPage.clickStartTakeoffButton();
                        await searchAndAddTakeoffItem(contentSearchTestData.ContentSearchData4.searchKey, 0);
                        await ticksheetPage.enterQuantity(contentSearchTestData.ContentSearchData4.quantity);
                        expect(await ticksheetPage.getAllValuesForATakeoffItem(0)).toEqual([contentSearchTestData.ContentSearchData4.takeoffList,
                        contentSearchTestData.ContentSearchData4.size,
                        contentSearchTestData.ContentSearchData4.validateQuantity,
                        contentSearchTestData.ContentSearchData4.price,
                        contentSearchTestData.ContentSearchData4.discountMultiplier,
                        contentSearchTestData.ContentSearchData4.netPrice,
                        contentSearchTestData.ContentSearchData4.priceLabourUnit,
                        contentSearchTestData.ContentSearchData4.labourHrs,
                        contentSearchTestData.ContentSearchData4.totalPrice,
                        contentSearchTestData.ContentSearchData4.totalLabourHrs]);
                    })

                    it('Test02 ensure that selected items which are added to takeoff are available for selection in items drop down list', async () => {
                        await ticksheetPage.clickStartTakeoffButton();
                        await searchAndAddTakeoffItem(contentSearchTestData.ContentSearchData6.searchKey, 0);
                        await ticksheetPage.enterQuantity(contentSearchTestData.ContentSearchData6.quantity);
                        await searchAndAddTakeoffItem(contentSearchTestData.ContentSearchData5.searchKey, 0);
                        await ticksheetPage.enterQuantity(contentSearchTestData.ContentSearchData5.quantity);
                        await ticksheetPage.clickNextSummaryButton();
                        await navigateToTicksheetPage();
                        await ticksheetPage.clickStartTakeoffButton();
                        await ticksheetPage.clickItemSelectCell();
                        expect(await ticksheetPage.getAllItemsInDropDownList()).toEqual(jasmine.arrayContaining(
                            [contentSearchTestData.ContentSearchData4.itemName, contentSearchTestData.ContentSearchData6.itemName]));
                    })
                    break;

                case 'Mechanical':
                    it('Test01 ensure that selected search item can be added to takeoff', async () => {
                        await navigateToSystemsPage();
                        await addSystem('Chilled Water (Return)');
                        await systemsPage.clickBeginTakeoffButton();
                        await ticksheetPage.clickStartTakeoffButton();
                        await ticksheetPage.selectTakeoffListItem('Copper, Type L, 95/5 Solder-Chilled Water (Return)');
                        await searchAndAddTakeoffItem('DI Pipe MJ', 1);
                        await ticksheetPage.selectSize('6');
                        await ticksheetPage.enterQuantity(4);
                        expect(await ticksheetPage.getAllValuesForATakeoffItem(0)).toEqual(['  Copper, Type L, 95/5 Solder',
                            'DI Pipe MJ', '6', '4.00', '0.00', '', '0.00', 'Ft', '0.000', '0.00', '0.000']);
                    })

                    it('Test02 ensure that selected items which are added to takeoff are available for selection in items drop down list', async () => {
                        await ticksheetPage.clickStartTakeoffButton();
                        await searchAndAddTakeoffItem('UltraMatic Model UMTB_0250H', 1);
                        await ticksheetPage.enterQuantity(4);
                        await searchAndAddTakeoffItem('Ultramatic Model UMTB_0200S', 1);
                        await ticksheetPage.enterQuantity(4);
                        await ticksheetPage.clickNextSummaryButton();
                        await navigateToTicksheetPage();
                        await ticksheetPage.clickStartTakeoffButton();
                        await ticksheetPage.clickItemSelectCell();
                        expect(await ticksheetPage.getAllItemsInDropDownList()).toContain(jasmine.arrayContaining(
                            ['DI Pipe MJ']));
                        expect(await ticksheetPage.getAllItemsInDropDownList()).toContain(jasmine.arrayContaining(
                            ['Ultramatic Model UMTB_0200S']));
                        expect(await ticksheetPage.getAllItemsInDropDownList()).toContain(jasmine.arrayContaining(
                            ['UltraMatic Model UMTB_0250H']));
                    })
                    break;
            }
    }
})




