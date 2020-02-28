import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { ScheduleItemsPage } from "../../schedule-items/pages/schedule-items.page";
import { EstimateSetupPage } from "../../pages/estimate-setup.page";
import { addNewScheduleItem } from "../../schedule-items/utils/add-edit-delete-schedule-item.util";
import { login } from "../../../authenticate/utils/login-helper.util";
import { SystemsPage } from "../../../systems/pages/systems.page";
import { AssignSchedulePanePage } from "../../../systems/pages/assign-schedule-items-pane.page";
import { TicksheetPage } from "../../../ticksheet/pages/ticksheet.page";
import { addSystem, assignSheduleListToSystem } from "../../../systems/utils/add-system-helper.util";
import { navigateToTicksheetPage, navigateToSummaryPage } from "../../../common/utils/navigation-helper.util";
import { addTakeoffItem } from "../../../ticksheet/utils/upload-takeoff-item-helper.util";
import { PricedItemsPage } from "../../../summary/pricedItems/pages/priced-items.page";

describe('Spec01 - Add schedule items tests', () => {
  const estimateName = generateUniqueName('AddScheduleItemsTests');
  const estimateSetUpPage = new EstimateSetupPage();
  const scheduleItemsPage = new ScheduleItemsPage();
  const systemsPage = new SystemsPage();
  const assignScheduleItemsPanePage = new AssignSchedulePanePage();
  const ticksheetPage = new TicksheetPage();
  const pricedItemsPage = new PricedItemsPage();

  beforeAll(async (done) => {
    await login();
    await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
    await estimateSetUpPage.clickScheduleItemsLink();
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 ensure that added schedule item is available for selection on systems page', async () => {
    await addNewScheduleItem(0, ['Item0', 'Description0', 'Pipe', '450.000', '330.00', 'Count based']);
    await estimateSetUpPage.clickSystemsLink();
    expect(await assignScheduleItemsPanePage.getAllItemsInAssignSchedulePane()).toEqual(['Pipe']);
  })

  it('Test02 ensure that added schedule item is available for selection on ticksheet page', async () => {
    await addSystem('Chilled Water (Return)');
    await assignSheduleListToSystem('Chilled Water (Return)', 'Pipe', true);
    await navigateToTicksheetPage();
    await ticksheetPage.clickStartTakeoffButton();
    await ticksheetPage.selectTakeoffListItem('Pipe-Chilled Water (Return)');
    expect(await ticksheetPage.getAllItemsInDropDownList()).toEqual(['Item0']);
  })

  it('Test03 ensure that schedule item can be added on ticksheet page', async () => {
    await ticksheetPage.clickCancelTakeoffButton();
    await ticksheetPage.clickStartTakeoffButton();
    await addTakeoffItem('Pipe-Chilled Water (Return)', 'Item0', 'No Size', 78);
    expect(await ticksheetPage.getAllValuesForATakeoffItem(0)).toEqual([
      '  Pipe',
      'Item0',
      'No Size',
      '78.00',
      '330.00',
      '1.000',
      '330.00',
      '450.000',
      '25,740.00',
      '35,100.000'
    ])
  })

  it('Test04 ensure that schedule item which is added as takeoff is correct on summary page', async () => {
    await navigateToSummaryPage();
    expect(await pricedItemsPage.getAllCellValuesForRow(0)).toEqual([
      'Custom Item',
      'Item0',
      'No Size',
      '',
      '',
      '78.00 ',
      '330.00',
      '1.000',
      '330.00',
      '450.000',
      '25,740.00',
      '35,100.000'
    ])
  })
})