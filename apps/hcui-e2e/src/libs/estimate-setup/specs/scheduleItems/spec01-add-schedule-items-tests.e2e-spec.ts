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

  it('Test01 ensure that new row is added when valid symbol , item type and quantity is are entered', async () => {
    await addNewScheduleItem(0, ['Symbol0', '', 'Pipe', '0.000', '0.00', 'Count based']);
    expect(await scheduleItemsPage.getNumberOfRows()).toEqual(2);
  })

  it('Test02 ensure that same symbol cannot be entered when adding a new item', async () => {
    await scheduleItemsPage.enterNewValueInGridCell(1, ScheduleItemsGridColumns.Symbol, 'Symbol0');
    await scheduleItemsPage.acceptNewGridValueUsingEnterKey(1, ScheduleItemsGridColumns.Symbol);
    expect(await scheduleItemsPage.getInvalidErrorMessage(1, ScheduleItemsGridColumns.Symbol)).toEqual('Symbol must be unique');
  })
})