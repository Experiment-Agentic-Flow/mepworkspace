import { browser } from "protractor";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { navigateToSystemsPage, navigateToCloseoutPage, navigateToEstimatesPage, navigateToScheduleItemsPage, navigateToTicksheetPage } from "../../../common/utils/navigation-helper.util";
import { EstimateSetupPage } from "../../../estimate-setup/pages/estimate-setup.page";
import { TicksheetPage } from "../../../ticksheet/pages/ticksheet.page";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { login } from "../../../authenticate/utils/login-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
//import { addSystems, addSystem } from "../../../systems/utils/add-system-helper.util";
//import { navigateToTicksheetPage } from "../../../common/utils/navigation-helper.util";
import { searchAndAddTakeoffItem } from "../utils/content-search.util";
import { HoneycombIndexPage } from "../../../../../src/app/pages/honeycomb-index.page";
import { countBasedItemData } from "../../../../../test-data/luckins-item-data/count-based-item-data";
import { PricedItemsPage } from "../../../summary/pricedItems/pages/priced-items.page";
import { contentSearchTestData } from "../test-data/content-search-test-data";
import { SaveCompanysettingsPopupPage } from "../../../../../src/libs/company-settings/pages/company-settings.page";
import { CompanySettingsPage } from '../../../../../page-models/company-settings/company-settings.page';
import { addNewScheduleItem } from "../../../estimate-setup/schedule-items/utils/add-edit-delete-schedule-item.util";
import { addSystem, assignSheduleListToSystem } from "../../../systems/utils/add-system-helper.util";
import { addTakeoffItem } from "../../../ticksheet/utils/upload-takeoff-item-helper.util";
import { SystemsPage } from "../../../systems/pages/systems.page";

describe('Spec02 - Add searched items to takeoff tests - region ' + browser.params.login.region, () => {
    const estimateName = generateUniqueName('AddSearchedItemsToTakeoffTests');
    const estimateSetupPage = new EstimateSetupPage();
    const ticksheetPage = new TicksheetPage();
    const pricedItemsPage = new PricedItemsPage();
    const honeycombIndexPage = new HoneycombIndexPage();
    const saveCompanysettingsPopupPage = new SaveCompanysettingsPopupPage();
    const companySettingsPage = new CompanySettingsPage();
    const systemsPage = new SystemsPage();


    beforeAll(async (done) => {
        await login();
        switch (browser.params.login.region) {
            case 'UK':
                await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
                await navigateToTicksheetPage();
                break;
            case 'Swiss':
                await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
                await navigateToTicksheetPage();
                break;
            case 'US':
                console.log(browser.params.login.industry);
                switch (browser.params.login.industry) {
                    case 'Electrical':
                        await honeycombIndexPage.clickNewSettingsButton();
                        await honeycombIndexPage.clickcompanySettingsButton();
                        await saveCompanysettingsPopupPage.clickIndustrySelectInput();
                        await saveCompanysettingsPopupPage.selectValueFromIndustrySelectInput('Electrical');
                        await saveCompanysettingsPopupPage.isSaveButtonEnabled();
                        await saveCompanysettingsPopupPage.clickSaveButton();
                        await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
                        await navigateToTicksheetPage();
                        break;
                    case 'Mechanical':
                        await honeycombIndexPage.clickNewSettingsButton();
                        await honeycombIndexPage.clickcompanySettingsButton();
                        await saveCompanysettingsPopupPage.clickIndustrySelectInput();
                        await saveCompanysettingsPopupPage.selectValueFromIndustrySelectInput('Mechanical');
                        await saveCompanysettingsPopupPage.isSaveButtonEnabled();
                        await saveCompanysettingsPopupPage.clickSaveButton();
                        await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
                        await navigateToSystemsPage();
                        break;
                }
        }
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    switch (browser.params.login.region) {
        case 'UK':
            it('Test01 ensure that selected search item can be added to takeoff', async () => {
                await ticksheetPage.clickStartTakeoffButton();
                await searchAndAddTakeoffItem(contentSearchTestData.ContentSearchData1.searchKey, 0);
                await ticksheetPage.enterQuantity(contentSearchTestData.ContentSearchData1.quantity);
                expect(await ticksheetPage.getAllValuesForATakeoffItem(0)).toEqual(['  ' +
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
        case 'Swiss':
            it('Test01 ensure that selected search item can be added to takeoff', async () => {
                await ticksheetPage.clickStartTakeoffButton();
                await searchAndAddTakeoffItem('prod', 1);
                await ticksheetPage.enterQuantity(100);
                expect(await ticksheetPage.getAllValuesForATakeoffItem(0)).toEqual(['11490', 'Ista 11490 doprimo 3 radio net ready - e',
                    '100.00', '50.00', '1.000', '50.00', 'EACH', '0.000', '5’000.00', '0.000']);
            })

            it('Test02 ensure that selected and items which are added to takeoff are available for selection in items drop down list', async () => {
                await ticksheetPage.clickStartTakeoffButton();
                await searchAndAddTakeoffItem('414.060.181', 1);
                await searchAndAddTakeoffItem('39995', 1);
                await ticksheetPage.clickNextSummaryButton();
                await navigateToTicksheetPage();
                await ticksheetPage.clickStartTakeoffButton();
                await ticksheetPage.clickItemSelectCell();
                expect(await ticksheetPage.getAllItemsInDropDownList()).toEqual(jasmine.arrayContaining(
                    ['Ista 39995 ista Montageblock duo eco fu', 'Ista 11490 doprimo 3 radio net ready - e', 'Arthur Flury 414.060.181 Presskabelschuh']));
            })
            break;
        case 'US':
            if (browser.params.login.industry = "Electrical") {
                it('Test01 ensure that selected search item can be added to takeoff', async () => {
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

                it('Test02 ensure that selected and items which are added to takeoff are available for selection in items drop down list', async () => {
                    await ticksheetPage.clickStartTakeoffButton();
                    await searchAndAddTakeoffItem(contentSearchTestData.ContentSearchData6.searchKey, 0);
                    await ticksheetPage.enterQuantity(contentSearchTestData.ContentSearchData4.quantity);
                    await searchAndAddTakeoffItem(contentSearchTestData.ContentSearchData5.searchKey, 0);
                    await ticksheetPage.enterQuantity(contentSearchTestData.ContentSearchData4.quantity);
                    await ticksheetPage.clickNextSummaryButton();
                    await navigateToTicksheetPage();
                    await ticksheetPage.clickStartTakeoffButton();
                    await ticksheetPage.clickItemSelectCell();
                    expect(await ticksheetPage.getAllItemsInDropDownList()).toEqual(jasmine.arrayContaining(
                        [contentSearchTestData.ContentSearchData4.itemName, contentSearchTestData.ContentSearchData6.itemName]));
                })
                break;
            }
            else {
                it('Test01 ensure that selected search item can be added to takeoff', async () => {
                    await addSystem('Chilled Water (Return)');
                    await systemsPage.clickBeginTakeoffButton();
                    await addTakeoffItem('Copper, Type L, 95/5 Solder-Chilled Water (Return)', 'Type L Hard Copper Tube PE', '1-1/4', 145);
                    expect(await ticksheetPage.getAllValuesForATakeoffItem(0)).toEqual(['  Copper, Type L, 95/5 Solder',
                        'Type L Hard Copper Tube PE', '1-1/4', '145.00', '8.71', '1.000', '8.71', 'Ft', '0.060', '1,262.95', '8.700']);
                })

                it('Test02 ensure that selected and items which are added to takeoff are available for selection in items drop down list', async () => {
                    await ticksheetPage.clickStartTakeoffButton();
                    await searchAndAddTakeoffItem('UltraMatic Model UMTB_0250H Ductile Iron Threaded', 1);
                    await ticksheetPage.enterQuantity(contentSearchTestData.ContentSearchData4.quantity);
                    await searchAndAddTakeoffItem('Ultramatic Model UMTB_0200S Ductile Iron Threaded', 1);
                    await ticksheetPage.enterQuantity(contentSearchTestData.ContentSearchData4.quantity);
                    await ticksheetPage.clickNextSummaryButton();
                    await navigateToTicksheetPage();
                    await ticksheetPage.clickStartTakeoffButton();
                    await ticksheetPage.clickItemSelectCell();
                    expect(await ticksheetPage.getAllItemsInDropDownList()).toContain(jasmine.arrayContaining(
                        ['Type L Hard Copper Tube PE']));
                    expect(await ticksheetPage.getAllItemsInDropDownList()).toContain(jasmine.arrayContaining(
                        ['Ultramatic Model UMTB_0200S']));
                    expect(await ticksheetPage.getAllItemsInDropDownList()).toContain(jasmine.arrayContaining(
                        ['UltraMatic Model UMTB_0250H']));
                })
                break;

            }
    }
})




