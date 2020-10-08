import { login } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { EstimateSetupPage } from "../../pages/estimate-setup.page";
import { ScheduleItemsPage, ScheduleItemsGridColumns } from "../../schedule-items/pages/schedule-items.page";
import { addMultipleItems } from "../../schedule-items/utils/add-edit-delete-schedule-item.util";
import { addSystem } from "../../../systems/utils/add-system-helper.util";
import { navigateToTicksheetPage } from "../../../common/utils/navigation-helper.util";
import { SystemsPage } from "../../../systems/pages/systems.page";
import { AssignSchedulePanePage } from "../../../systems/pages/assign-schedule-items-pane.page";
import { addTakeoffItem } from "../../../ticksheet/utils/upload-takeoff-item-helper.util";
import { TicksheetPage } from "../../../ticksheet/pages/ticksheet.page";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";

describe('Spec03 - Delete schedule items tests ', () => {
  const estimateName = generateUniqueName('DeleteScheduleItemsTests');
  const estimateSetUpPage = new EstimateSetupPage();
  const scheduleItemsPage = new ScheduleItemsPage();
  const systemsPage = new SystemsPage();
  const assignScheduleItemsPanePage = new AssignSchedulePanePage();
  const ticksheetPage = new TicksheetPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();

  beforeAll(async (done) => {
    await login();
    await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
    await estimateSetUpPage.clickScheduleItemsLink();
    await addMultipleItems(0, 4, [
      ['CHWP-1', 'Description01', 'Vertical Inline', '16.97', '2,315.00', 'Count based'],
      ['CHWP-2', 'Description2', 'Inline', '1.55', '140.00', 'Count based'],
      ['HWP-1', 'Description2', 'End Suction', '16.97', '4,050.00', 'Count based'],
      ['HWP-2', 'Description2', 'Vertical Inline', '4.03', '935.00', 'Count based'],
    ]);
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 ensure that schedule item gets deleted', async () => {
    await scheduleItemsPage.deleteScheduleItem('CHWP-1');
    expect(await scheduleItemsPage.getNumberOfRows()).toEqual(4);
  })

  it('Test02 navigate away from schedule page and ensure that the list is saved after deletion', async () => {
    await estimateSetUpPage.clickDrawingsLink();
    await estimateSetUpPage.clickScheduleItemsLink();
    expect(await scheduleItemsPage.getNumberOfRows()).toEqual(4);
  })

  it('Test03 ensure that blank row cannot be deleted', async () => {
    await scheduleItemsPage.deleteScheduleItem('');
    expect(await scheduleItemsPage.getNumberOfRows()).toEqual(4);
  })

  it('Test04 delete a row and ensure that correct rows are displayed', async () => {
    await scheduleItemsPage.deleteScheduleItem('CHWP-2')
    expect(await scheduleItemsPage.getAllCellValuesForRow(0)).toEqual([ ' HWP-1 ', ' Description2 ', 'End Suction', ' 16.970 ', ' 4,050.00 ', 'Count based' ]);
    expect(await scheduleItemsPage.getAllCellValuesForRow(1)).toEqual([ ' HWP-2 ', ' Description2 ', 'Vertical Inline', ' 4.030 ', ' 935.00 ', 'Count based' ]);
  })

  it('Test05 ensure that schedule item assigned to a system can be deleted', async () => {
    await secondaryNavigationPage.clickSystemsLink();
    await addSystem('Chilled Water (Return)');
    await assignScheduleItemsPanePage.selectScheduleItem('End Suction');
    await systemsPage.clickSystemToAddScheduleItem('Chilled Water (Return)');
    await estimateSetUpPage.clickScheduleItemsLink();
    await scheduleItemsPage.deleteScheduleItem('HWP-1');
    expect(await scheduleItemsPage.getNumberOfRows()).toEqual(2);
    expect(await scheduleItemsPage.getAllCellValuesForRow(0)).toEqual([ ' HWP-2 ', ' Description2 ', 'Vertical Inline', ' 4.030 ', ' 935.00 ', 'Count based' ]);
  })

  it('Test06 ensure that schedule item which has takeoff associated with it cannot be deleted', async () => {
    await secondaryNavigationPage.clickSystemsLink();
    await assignScheduleItemsPanePage.clickSelectAllScheduleItemsCheckbox();
    await systemsPage.clickSystemToAddScheduleItem('Chilled Water (Return)', true);
    await navigateToTicksheetPage();
    await addTakeoffItem('Vertical Inline-Chilled Water (Return)','HWP-2','No Size',7);
    await ticksheetPage.clickMenuButton();
    await ticksheetPage.clickEstimateSetUpLink();
    await estimateSetUpPage.clickScheduleItemsLink();
    expect(await scheduleItemsPage.canDeleteRow(0)).toBeFalsy();
  })

  it('Test07 ensure that schedule item can be deleted when takeoff associated with the item is deleted', async () => {
    await navigateToTicksheetPage();
    await ticksheetPage.deleteTakeoffItem(0);
    await ticksheetPage.clickMenuButton();
    await ticksheetPage.clickEstimateSetUpLink();
    await estimateSetUpPage.clickScheduleItemsLink();
    expect(await scheduleItemsPage.isDeleteButtonEnabled(0)).toBeTruthy();
  })
})