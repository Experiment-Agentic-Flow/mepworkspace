import { login } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { EstimateSetupPage } from "../../pages/estimate-setup.page";
import { ScheduleItemsPage, ScheduleItemsGridColumns } from "../../schedule-items/pages/schedule-items.page";
import { addNewScheduleItem, addMultipleItems } from "../../schedule-items/utils/add-edit-delete-schedule-item.util";

describe('Spec03 - Delete schedule items tests ', () => {
  const estimateName = generateUniqueName('DeleteScheduleItemsTests');
  const estimateSetUp = new EstimateSetupPage();
  const scheduleItemsPage = new ScheduleItemsPage();

  beforeAll(async (done) => {
    await login();
    await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
    await estimateSetUp.clickScheduleItemsLink();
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
    await scheduleItemsPage.clickDeleteButton(0);
    expect(await scheduleItemsPage.getNumberOfRows()).toEqual(4);
  })

  it('Test02 navigate away from schedule page and ensure that the list is saved after deletion', async () => {
    await estimateSetUp.clickDrawingsLink();
    await estimateSetUp.clickScheduleItemsLink();
    expect(await scheduleItemsPage.getNumberOfRows()).toEqual(4);
  })

  it('Test03 ensure that blank row cannot be deleted', async () => {
    await scheduleItemsPage.clickDeleteButton(3);
    expect(await scheduleItemsPage.getNumberOfRows()).toEqual(4);
  })

  it('Test04 delete a row and ensure that correct rows are displayed', async () => {
    await scheduleItemsPage.clickDeleteButton(0);
    expect(await scheduleItemsPage.getAllCellValuesForRow(1)).toEqual([ ' HWP-2 ', ' Description2 ', 'Vertical Inline', ' 4.030 ', ' 935.00 ', 'Count based' ]),
    expect(await scheduleItemsPage.getAllCellValuesForRow(0)).toEqual([ ' HWP-1 ', ' Description2 ', 'End Suction', ' 16.970 ', ' 4,050.00 ', 'Count based' ]);
  })

})