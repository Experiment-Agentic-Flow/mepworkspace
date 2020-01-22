import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { EstimateSetupPage } from "../../pages/estimate-setup.page";
import { EstimateSetupComponent } from "apps/hcui/src/app/estimate-setup/estimate-setup.component";
import { ScheduleItemsPage, ScheduleItemsGridColumns } from "../../schedule-items/pages/schedule-items.page";
import { ItemLists } from "../../../systems/pages/systems.page";
import { browser } from "protractor";
import { addNewScheduleItem, addMultipleItems } from "../../schedule-items/utils/add-edit-delete-schedule-item.util";

describe('spec02-add new item type',()=>{
  const estimateName = generateUniqueName('itemType')
  const estimateSetupPage = new EstimateSetupPage();
  const scheduleItemsPage = new ScheduleItemsPage();
  
  beforeAll(async(done)=>{
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
    await estimateSetupPage.clickScheduleItemsLink();
    await addMultipleItems(0, 5, [
      ['Symbol1', 'Description01', 'Equipment01', '', '','Count based'],
      ['Symbol2', 'Description2', 'Equipment02', '', '','Count based'],
      ['Symbol3', 'Description2', 'Equipment03', '', '','Count based'],
      ['Symbol4', 'Description2', 'Equipment04', '', '','Count based'],
      ['Symbol5', 'Description2', 'Equipment05', '', '','Count based'],
    ]);
    done()
  })

  it('Test01 ensure that item Type is added to the list',async()=>{
    expect(await scheduleItemsPage.getCountOfItemTypeDropDownList(5,ScheduleItemsGridColumns.ItemType)).toEqual(5);

  })

})