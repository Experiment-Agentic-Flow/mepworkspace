import { login } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { EstimateSetupPage } from "../../pages/estimate-setup.page";
import { ScheduleItemsPage, ScheduleItemsGridColumns } from "../pages/schedule-items.page";
import { addMultipleItems } from "../utils/add-edit-delete-schedule-item.util";
import { AssignSchedulePanePage } from "../../../systems/pages/assign-schedule-items-pane.page";
import { SystemsPage } from "../../../systems/pages/systems.page";
import { addSystem } from "../../../systems/utils/add-system-helper.util";
import { navigateToTicksheetPage } from "../../../common/utils/navigation-helper.util";
import { TicksheetPage } from "../../../ticksheet/pages/ticksheet.page";

describe('Spec02 - Item type tests', () => {
  const estimateName = generateUniqueName('ItemTypeTests')
  const estimateSetupPage = new EstimateSetupPage();
  const scheduleItemsPage = new ScheduleItemsPage();
  const assignSchedulePanePage = new AssignSchedulePanePage();
  const systemsPage = new SystemsPage();
  const ticksheetPage = new TicksheetPage();

  beforeAll(async (done) => {
    await login();
    await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
    await estimateSetupPage.clickScheduleItemsLink();
    await addMultipleItems(0, 4, [
      ['CHWP-1', 'Description01', 'Vertical Inline', '16.97', '2,315.00', 'Count based'],
      ['CHWP-2', 'Description02', 'Inline', '1.55', '140.00', 'Count based'],
      ['HWP-1', 'Description03', 'End Suction', '16.97', '4,050.00', 'Count based'],
      ['HWP-2', 'Description04', 'Vertical Inline', '4.03', '935.00', 'Count based'],
    ]);
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 ensure that item Type is added to the list', async () => {
    expect(await scheduleItemsPage.getNumberOfItemsInItemTypeDropDownList(4)).toEqual(3);
    expect(await scheduleItemsPage.getAllItemTypes(4)).toEqual([
      'Vertical Inline',
      'Inline',
      'End Suction'
    ]);
  })

  it('Test02 ensure that real time filter is applied to item type drop down list', async () => {
    await scheduleItemsPage.enterNewValueInGridCell(4, ScheduleItemsGridColumns.ItemType, 'Inline');
    expect(await scheduleItemsPage.getAllItemTypes(4)).toEqual([
      'Vertical Inline',
      'Inline',
    ]);
    await scheduleItemsPage.enterNewValueInGridCell(4, ScheduleItemsGridColumns.ItemType, '');
  })

  it('Test03 ensure that item type can be selected from the drop down list', async () => {
    await scheduleItemsPage.selectItemTypeFromDropDownList(4, 'Vertical Inline');
    await scheduleItemsPage.tabToNextCell(4, ScheduleItemsGridColumns.ItemType);
    expect(await scheduleItemsPage.getValueInGridCell(4, ScheduleItemsGridColumns.ItemType)).toEqual('Vertical Inline');
  })

  it('Test04 ensure that item type is not deleted when an item is deleted', async () => {
    await scheduleItemsPage.clickDeleteButton(1);
    expect(await scheduleItemsPage.getNumberOfItemsInItemTypeDropDownList(3)).toEqual(3);
    expect(await scheduleItemsPage.getAllItemTypes(3)).toEqual([
      'Vertical Inline',
      'Inline',
      'End Suction'
    ]);
  })

  it('Test05 ensure that item type is not available for selection in assign schedules pane if there is no item with the item type', async () => {
    await estimateSetupPage.clickSystemsLink();
    expect(await assignSchedulePanePage.getAllItemsInAssignSchedulePane()).toEqual(['Vertical Inline', 'End Suction']);
    await addSystem('Chilled Water (Return)');
  })

  it('Test06 ensure that added schedule item type is available for selection on ticksheet page', async () => {
    await assignSchedulePanePage.selectScheduleItem('End Suction');
    await systemsPage.clickSystemToAddScheduleItem('Chilled Water (Return)');
    expect(await assignSchedulePanePage.getAllItemsInAssignSchedulePane()).toEqual(['Vertical Inline']);
    await assignSchedulePanePage.selectScheduleItem('End Suction');
    await systemsPage.clickSystemToAddScheduleItem('Chilled Water (Return)', true);
    await navigateToTicksheetPage();
    await ticksheetPage.clickStartTakeoffButton();
    await ticksheetPage.clickTakeoffListSelectCell();
    expect(await ticksheetPage.isTakeoffListItemDisplayed('Pipe-Chilled Water (Return)')).toBeTruthy();
  })

  it('Test07 ensure that when item type is unassigned and if there is an item with the item type, item type is available for selection in assign schedules pane', async () => {
    await ticksheetPage.clickMenuButton();
    await ticksheetPage.clickEstimateSetUpLink();    
    await systemsPage.selectSystemForEditing('Chilled Water (Return)');
    await systemsPage.deleteScheduleList(0);
    await systemsPage.saveSelectedSystem();
    expect(await assignSchedulePanePage.getAllItemsInAssignSchedulePane()).toEqual(['End Suction']);
  })

  it('Test08 ensure that item type stays assigned to a system when the only item with that item type is deleted', async () => {
    await assignSchedulePanePage.selectScheduleItem('End Suction');
    await systemsPage.clickSystemToAddScheduleItem('Chilled Water (Return)', true);
    await estimateSetupPage.clickScheduleItemsLink();
    await scheduleItemsPage.clickDeleteButton(1);
    await estimateSetupPage.clickSystemsLink();
    expect(await systemsPage.getAllItemListsDescriptions('Chilled Water (Return)')).toContain('End Suction');
  })

  it('Test09 ensure that when item type is unassigned and if there is no item with the item type, item type is not available for selection in assign schedules pane', async () => {
    await systemsPage.selectSystemForEditing('Chilled Water (Return)');
    await systemsPage.deleteScheduleList(0);
    await systemsPage.saveSelectedSystem();
    expect(await assignSchedulePanePage.getAllItemsInAssignSchedulePane()).toEqual(['Vertical Inline']);
  })
})