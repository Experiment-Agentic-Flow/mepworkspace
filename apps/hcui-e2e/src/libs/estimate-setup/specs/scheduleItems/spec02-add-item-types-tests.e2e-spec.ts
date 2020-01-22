import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { EstimateSetupPage } from "../../pages/estimate-setup.page";
import { ScheduleItemsPage, ScheduleItemsGridColumns } from "../../schedule-items/pages/schedule-items.page";
import { addMultipleItems } from "../../schedule-items/utils/add-edit-delete-schedule-item.util";

describe('spec02-add new item type', () => {
  const estimateName = generateUniqueName('ItemTypeTests')
  const estimateSetupPage = new EstimateSetupPage();
  const scheduleItemsPage = new ScheduleItemsPage();

  beforeAll(async (done) => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
    await estimateSetupPage.clickScheduleItemsLink();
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
  })

  it('Test03 ensure that item type can be selected from the drop down list', async () => {
    await scheduleItemsPage.selectItemTypeFromDropDownList(4, 'Vertical Inline');
    await scheduleItemsPage.acceptNewGridValueUsingEnterKey(4, ScheduleItemsGridColumns.ItemType);
    await scheduleItemsPage.tabToNextCell(4, ScheduleItemsGridColumns.ItemType);
    expect(await scheduleItemsPage.getValueInGridCell(4, ScheduleItemsGridColumns.ItemType)).toEqual(' Vertical Inline ');
  })
})