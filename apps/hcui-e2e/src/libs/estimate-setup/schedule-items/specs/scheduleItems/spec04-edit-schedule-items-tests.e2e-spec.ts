import { login } from "../../../../authenticate/utils/login-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../../estimates/pages/create-estimate-pop-up.page";
import { ScheduleItemsPage, ScheduleItemsGridColumns } from "../../../schedule-items/pages/schedule-items.page";
import { EstimateSetupPage } from "../../../pages/estimate-setup.page";
import { addNewScheduleItem, addMultipleItems } from "../../../schedule-items/utils/add-edit-delete-schedule-item.util";
import { browser } from "protractor";

describe('Spec01 - Edit schedule items tests', () => {
  const estimateName = generateUniqueName('AddScheduleItemsTests');
  const scheduleItemsPage = new ScheduleItemsPage();
  const estimateSetupPage = new EstimateSetupPage();

  beforeAll(async (done) => {
    await login();
    await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
    await estimateSetupPage.clickScheduleItemsLink();
    await addMultipleItems(0, 1, [
      ['CHWP-1', 'Description01', 'Vertical Inline', '16.97', '2,315.00', 'Count based'],
    ]);
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 ensure that a validation error message is displayed when symbol is blank in an already added row', async () => {
    await scheduleItemsPage.enterNewValueInGridCell(0, ScheduleItemsGridColumns.Symbol, '');
    await scheduleItemsPage.acceptNewGridValueUsingEnterKey(0, ScheduleItemsGridColumns.Symbol);
    expect(await scheduleItemsPage.getInvalidErrorMessage(0, ScheduleItemsGridColumns.Symbol)).toEqual('Symbol is required');
    await scheduleItemsPage.enterNewValueInGridCell(0, ScheduleItemsGridColumns.Symbol, 'CHWP-1');
    await scheduleItemsPage.acceptNewGridValueUsingEnterKey(0, ScheduleItemsGridColumns.Symbol);
  })

  it('Test02 ensure that a validation error message is displayed when item type is blank in an already added row', async () => {
    await scheduleItemsPage.enterNewValueInGridCell(0, ScheduleItemsGridColumns.ItemType, '');
    expect(await scheduleItemsPage.getInvalidErrorMessage(0, ScheduleItemsGridColumns.ItemType)).toEqual('Item type is required');
    await scheduleItemsPage.enterNewValueInGridCell(0, ScheduleItemsGridColumns.ItemType, 'Vertical Inline');
  })
})