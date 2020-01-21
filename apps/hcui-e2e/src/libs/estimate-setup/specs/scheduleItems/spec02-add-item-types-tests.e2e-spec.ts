import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { EstimateSetupPage } from "../../pages/estimate-setup.page";
import { EstimateSetupComponent } from "apps/hcui/src/app/estimate-setup/estimate-setup.component";
import { ScheduleItemsPage, ScheduleItemsGridColumns } from "../../schedule-items/pages/schedule-items.page";
import { ItemLists } from "../../../systems/pages/systems.page";
import { browser } from "protractor";

describe('spec02-add new item type',()=>{
  const estimateName = generateUniqueName('takeOffItem')
  const estimateSetupPage = new EstimateSetupPage();
  const scheduleItemsPage = new ScheduleItemsPage();
  
  beforeAll(async(done)=>{
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
    await estimateSetupPage.clickScheduleItemsLink();
    done()
  })

  it('Test01- Ensure that item Type is added to the list',async()=>{
    await scheduleItemsPage.enterNewValueInGridCell(0,ScheduleItemsGridColumns.ItemType,"Test1");
    browser.sleep(5000);

    



  })

})