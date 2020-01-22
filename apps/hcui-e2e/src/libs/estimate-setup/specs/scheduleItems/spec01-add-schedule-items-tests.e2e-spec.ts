import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { ScheduleItemsPage, ScheduleItemsGridColumns } from "../../schedule-items/pages/schedule-items.page";
import { EstimateSetupPage } from "../../pages/estimate-setup.page";
import { addNewScheduleItem } from "../../schedule-items/utils/add-edit-delete-schedule-item.util";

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
    await scheduleItemsPage.enterNewValueInGridCell(0, ScheduleItemsGridColumns.Symbol, 'Symbol0');     
    await scheduleItemsPage.acceptNewGridValueUsingEnterKey(0, ScheduleItemsGridColumns.Symbol);
    expect(await scheduleItemsPage.getNumberOfRows()).toEqual(1);
  })

  it('Test02 ensure that new row is not added when only item type is entered', async () => {
    await scheduleItemsPage.enterNewValueInGridCell(0, ScheduleItemsGridColumns.ItemType, 'Equipment');
    await scheduleItemsPage.acceptNewGridValueUsingEnterKey(0, ScheduleItemsGridColumns.ItemType);
    expect(await scheduleItemsPage.getNumberOfRows()).toEqual(1);
  })

  it('Test03 ensure that new row is not added when only quantity is is entered', async () => {
    await scheduleItemsPage.enterNewValueInGridCell(0, ScheduleItemsGridColumns.QuantityIs, 'Count based');
    await scheduleItemsPage.acceptNewGridValueUsingEnterKey(0, ScheduleItemsGridColumns.QuantityIs);
    expect(await scheduleItemsPage.getNumberOfRows()).toEqual(1);
  })

  it('Test04 ensure that new row is added when valid symbol and item type are entered', async () => {
    await addNewScheduleItem(0, ['Symbol0', '', 'Equipment', '', '', '']);
    expect(await scheduleItemsPage.getNumberOfRows()).toEqual(2);
  })

  it('Test05 ensure that same symbol cannot be entered when adding a new item', async () => {
    await scheduleItemsPage.enterNewValueInGridCell(1, ScheduleItemsGridColumns.Symbol, 'Symbol0');
    await scheduleItemsPage.acceptNewGridValueUsingEnterKey(1, ScheduleItemsGridColumns.Symbol);
    expect(await scheduleItemsPage.getInvalidErrorMessage(1, ScheduleItemsGridColumns.Symbol)).toEqual('Symbol must be unique');
  })
})