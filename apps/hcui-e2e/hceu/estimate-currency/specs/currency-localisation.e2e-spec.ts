import { browser } from 'protractor';
import { login } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { TakeoffPage } from "../../../src/libs/takeoff/pages/takeoff.page";
import { TicksheetPage } from "../../../src/libs/ticksheet/pages/ticksheet.page";
import { SummaryPage } from "../../../src/libs/summary/pages/summary.page";
import { LabourPage } from "../../../src/libs/closeout/pages/closeout-labour.page";
import { CloseoutPage } from "../../../src/libs/closeout/pages/closeout.page";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { CloseoutDirectLaborPage } from "../../../src/libs/closeout/pages/closeout-direct-labor.page";
import { CloseoutBreakdownFactoringPage } from "../../../src/libs/closeout/pages/closeout-breakdown-factoring.page";
import { CloseoutIndirectLaborPage } from "../../../src/libs/closeout/pages/closeout-indirect-labor.page";
import { CloseoutRentalEquipmentPage } from "../../../src/libs/closeout/pages/closeout-rental-equipment.page";
import { CloseoutGeneralExpensesPage } from "../../../src/libs/closeout/pages/closeout-general-expenses.page";
import { CloseoutSubcontractorsPage } from "../../../src/libs/closeout/pages/closeout-subcontractors.page";
import { CloseoutFinalPricingPage } from "../../../src/libs/closeout/pages/closeout-final-pricing.page";
import { EstimateMeasurementUnits, EstimateLaborUnits } from '../../../src/libs/estimates/pages/create-estimate-pop-up.page';
import { currencyLocalisationData } from "../../../test-data/localisation/currency-localisation-data";

describe('Verify currency across application', () => {
  const estimateName = generateUniqueName('UK currency');
  const takeoffPage = new TakeoffPage();
  const tickSheetPage = new TicksheetPage();
  const summaryPage = new SummaryPage();
  const labourPage = new LabourPage();
  const closeoutPage = new CloseoutPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const closeoutDirectLaborPage = new CloseoutDirectLaborPage();
  const closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();
  const closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();
  const closeoutRentalEquipmentPage = new CloseoutRentalEquipmentPage();
  const closeoutGeneralExpensesPage = new CloseoutGeneralExpensesPage();
  const closeoutSubContractorsPage = new CloseoutSubcontractorsPage();
  const closeoutFinalPricingPage = new CloseoutFinalPricingPage();
  const regionLocale = browser.params.login.currencyLocale;
  const locale = currencyLocalisationData[regionLocale];

  beforeAll(async (done) => {
    await login();
    if (regionLocale === 'UK' || regionLocale === 'CH') {
      await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
    }
    else if (regionLocale === 'US' || regionLocale === 'CA') {
      await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
    }
    await secondaryNavigationPage.clickTakeoffLink();
    done();
  });

  it('Test01 Ensure '+regionLocale+ ' currency in Take-off', async () => {
    expect(await takeoffPage.getTakeoffMaterial()).toContain(locale.currency);
  });

  it('Test02 Ensure '+regionLocale+ ' currency in Summary', async () => {
    await tickSheetPage.clickNextSummaryButton();
    expect(await summaryPage.getSummaryMaterial()).toContain(locale.currency);
    expect(await summaryPage.getPriceHeader()).toContain(locale.priceHeader);
    expect(await summaryPage.getNetPriceHeader()).toContain(locale.netPriceHeader);
    expect(await summaryPage.getTotalPriceHeader()).toContain(locale.totalPriceHeader);
  });

  it('Test03 Ensure '+regionLocale+ ' currency in Tender - Labour', async () => {
    await secondaryNavigationPage.clickCloseoutLink();
    expect(await labourPage.getTotalLabourCost()).toContain(locale.currency);
    expect(await labourPage.getProjectTotal()).toContain(locale.currency);
    expect(await labourPage.getDirectLabourTotalCost()).toContain(locale.currency);
    expect(await labourPage.getBreakdownFactoringTotalCost()).toContain(locale.currency);
    expect(await labourPage.getIndirectLabourTotalCost()).toContain(locale.currency);
  });

  it('Test04 Ensure '+regionLocale+ ' currency in Tender - Direct Labour', async () => {
    await closeoutPage.clickDirectLaborStartButton();
    expect(await closeoutDirectLaborPage.getAverageOrCalculatedCrewRateCostHeader()).toContain(locale.costHeader);
    expect(await closeoutDirectLaborPage.returnTotalLaborCost()).toContain(locale.currency);
    expect(await closeoutDirectLaborPage.getProjectTotal()).toContain(locale.currency);
    await closeoutDirectLaborPage.clickRateTableDropdown();
    await closeoutDirectLaborPage.clickCalculatedCrewRateDropdown();
    expect(await closeoutDirectLaborPage.getAverageOrCalculatedCrewRateCostHeader()).toContain(locale.costHeader);
  });

  it('Test05 Ensure '+regionLocale+ ' currency in Tender - Breakdown Factoring', async () => {
    await closeoutDirectLaborPage.clickLaborButton();
    await closeoutPage.clickBreakdownFactoringStartButton();
    expect(await closeoutBreakdownFactoringPage.getProjectTotal()).toContain(locale.currency);
  });

  it('Test06 Ensure '+regionLocale+ ' currency in Tender - Indirect Labour', async () => {
    await closeoutBreakdownFactoringPage.clickLaborButton();
    await closeoutPage.clickIndirectLaborStartButton();
    expect(await closeoutIndirectLaborPage.getCostHeader()).toContain(locale.costHeader);
    expect(await closeoutIndirectLaborPage.getTotalHeader()).toContain(locale.totalHeader);
    expect(await closeoutIndirectLaborPage.getTotalIndirectLaborCost()).toContain(locale.currency);
    expect(await closeoutIndirectLaborPage.getProjectTotal()).toContain(locale.currency);
  });

  it('Test07 Ensure '+regionLocale+ ' currency in Tender - Prelims', async () => {
    await closeoutPage.clickRentalEquipmentTab();
    expect(await closeoutRentalEquipmentPage.getSubTotalHeader()).toContain(locale.subTotalHeader);
    expect(await closeoutRentalEquipmentPage.getTotalHeader()).toContain(locale.totalHeader);
    expect(await closeoutRentalEquipmentPage.getEquipmentInitialCost()).toContain(locale.currency);
    expect(await closeoutRentalEquipmentPage.getTotalEquipmentCost()).toContain(locale.currency);
    expect(await closeoutRentalEquipmentPage.getProjectTotal()).toContain(locale.currency);
  });

  it('Test08 Ensure '+regionLocale+ ' currency in Tender - Overheads', async () => {
    await closeoutPage.clickGeneralExpensesTab();
    expect(await closeoutGeneralExpensesPage.getCostHeader()).toContain(locale.costHeader);
    expect(await closeoutGeneralExpensesPage.getSubTotalHeader()).toContain(locale.subTotalHeader);
    expect(await closeoutGeneralExpensesPage.getTotalHeader()).toContain(locale.totalHeader);
    expect(await closeoutGeneralExpensesPage.getEquipmentInitialCost()).toContain(locale.currency);
    expect(await closeoutGeneralExpensesPage.getTotalEquipmentCost()).toContain(locale.currency);
    expect(await closeoutGeneralExpensesPage.getProjectTotal()).toContain(locale.currency);
  });

  it('Test09 Ensure '+regionLocale+ ' currency in Tender - SubContractors', async () => {
    await closeoutPage.clickSubContractorsTab();
    await closeoutSubContractorsPage.clickAddSubcontractorGroupButton();
    await closeoutSubContractorsPage.clickAddQuoteButton();
    await closeoutSubContractorsPage.clickUseQuote();
    expect(await closeoutSubContractorsPage.getLumpSum()).toContain(locale.currencySymbol);
    expect(await closeoutSubContractorsPage.getSubTotal()).toContain(locale.currency);
    expect(await closeoutSubContractorsPage.getTotalCost()).toContain(locale.currency);
    expect(await closeoutSubContractorsPage.getProjectTotal()).toContain(locale.currency);
  });

  it('Test010 Ensure '+regionLocale+ ' UK currency in Tender - Final Pricing', async () => {
    await closeoutPage.clickFinalPricingTab();
    expect(await closeoutFinalPricingPage.getMaterialSubTotal()).toContain(locale.currency);
    expect(await closeoutFinalPricingPage.getLaborSubTotal()).toContain(locale.currency);
    expect(await closeoutFinalPricingPage.getRentalEquipmentSubTotal()).toContain(locale.currency);
    expect(await closeoutFinalPricingPage.getGeneralExpensesSubTotal()).toContain(locale.currency);
    expect(await closeoutFinalPricingPage.getSubContractorsSubTotal()).toContain(locale.currency);
    expect(await closeoutFinalPricingPage.getMaterialTotal()).toContain(locale.currency);
    expect(await closeoutFinalPricingPage.getLaborTotal()).toContain(locale.currency);
    expect(await closeoutFinalPricingPage.getRentalEquipmentTotal()).toContain(locale.currency);
    expect(await closeoutFinalPricingPage.getGeneralExpensesTotal()).toContain(locale.currency);
    expect(await closeoutFinalPricingPage.getSubContractorsTotal()).toContain(locale.currency);
    expect(await closeoutFinalPricingPage.getPriceditemsTotalCost()).toContain(locale.currency);
    expect(await closeoutFinalPricingPage.getDirectLaborTotalCost()).toContain(locale.currency);
    expect(await closeoutFinalPricingPage.getBreakdownfactoringTotalCost()).toContain(locale.currency);
    expect(await closeoutFinalPricingPage.getIndirectLaborTotalCost()).toContain(locale.currency);
    expect(await closeoutFinalPricingPage.getEstimateTotal()).toContain(locale.currency);
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

}); 