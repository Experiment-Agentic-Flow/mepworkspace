import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { ScheduleItemsPage, ScheduleItemsGridColumns } from "../../schedule-items/pages/schedule-items.page";
import { EstimateSetupPage } from "../../pages/estimate-setup.page";
import { browser } from "protractor";
import { addNewItem } from "../../schedule-items/utils/add-edit-delete-schedule-item.util";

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

  it('Test01 - ensure that new row is not added when only symbol is entered', async () => {
    await addNewItem(0, ['', 'Description0', '', '', '', '']);
    expect(await scheduleItemsPage.getNumberOfAllDataRows()).toEqual(1);
  })

  it('Test02 - ensure that new row is not added when only description is entered', async () => {
    await scheduleItemsPage.clearGridCell(0, ScheduleItemsGridColumns.Description);
    await scheduleItemsPage.clickGridCell(0, ScheduleItemsGridColumns.Symbol);
    await addNewItem(0, ['Symbol0', '', '', '', '', '']);
    expect(await scheduleItemsPage.getNumberOfAllDataRows()).toEqual(1);
  })

  it('Test03 - ensure that new row is added when valid symbol and description are entered', async () => {
    await scheduleItemsPage.clickGridCell(0, ScheduleItemsGridColumns.Symbol);
    await addNewItem(0, ['Symbol0', 'Description0', '', '', '', '']);
    expect(await scheduleItemsPage.getNumberOfAllDataRows()).toEqual(2);
  })
})