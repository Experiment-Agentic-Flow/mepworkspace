import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { ScheduleItemsPage, ScheduleItemsGridColumns } from "../../schedule-items/pages/schedule-items.page";
import { EstimateSetupPage } from "../../pages/estimate-setup.page";
import { addNewItem, addMultipleItems } from "../../schedule-items/utils/add-edit-delete-schedule-item.util";

describe('Spec01 - Add schedule items tests', () => {
  const estimateName = generateUniqueName('AddScheduleItemsTests');
  const scheduleItemsPage = new ScheduleItemsPage();
  const estimateSetupPage = new EstimateSetupPage();

  beforeAll(async (done) => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
    await estimateSetupPage.clickScheduleItemsLink();
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 ensure that new row is not added when only symbol is entered', async () => {
    await addNewItem(0, ['', 'Description0', '', '', '', '']);
    expect(await scheduleItemsPage.getNumberOfAllDataRows()).toEqual(1);
  })

  it('Test02 ensure that new row is not added when only description is entered', async () => {
    await scheduleItemsPage.clearGridCell(0, ScheduleItemsGridColumns.Description);
    await scheduleItemsPage.clickGridCell(0, ScheduleItemsGridColumns.Symbol);
    await addNewItem(0, ['Symbol0', '', '', '', '', '']);
    expect(await scheduleItemsPage.getNumberOfAllDataRows()).toEqual(1);
  })

  it('Test03 ensure that new row is added when valid symbol and description are entered', async () => {
    await scheduleItemsPage.clickGridCell(0, ScheduleItemsGridColumns.Symbol);
    await addNewItem(0, ['Symbol0', 'Description0', '', '', '', '']);
    expect(await scheduleItemsPage.getNumberOfAllDataRows()).toEqual(2);
  })

  it('Test04 ensure that same symbol cannot be entered when adding a new item', async () => {
    await scheduleItemsPage.clickGridCell(1, ScheduleItemsGridColumns.Symbol);
    await scheduleItemsPage.enterNewValueInGridCell(1, ScheduleItemsGridColumns.Symbol, 'Symbol0');
    await scheduleItemsPage.acceptNewGridValueUsingEnterKey(1, ScheduleItemsGridColumns.Symbol);
    expect(await scheduleItemsPage.isInvalidErrorMessageDisplayed(1, ScheduleItemsGridColumns.Symbol)).toBeTruthy();
    await addNewItem(1,['Symbol1', 'Description1', '', '', '', '']);
  })
})