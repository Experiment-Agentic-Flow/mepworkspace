import { browser } from "protractor";
import { login } from "../authenticate/utils/login-helper.util";
import { EstimatesPage } from "../estimates/pages/estimates.page";
import { TakeoffPage } from "../takeoff/pages/takeoff.page";
import { navigateToTicksheetPage } from "../common/utils/navigation-helper.util";
import { addTakeoffItem, addMultipleTakeoffItems } from "./utils/upload-takeoff-item-helper.util";

describe('Spec04 - Estimates awith MCAA labor unit and MCAA Authentication tests', () => {
  const estimatesPage = new EstimatesPage();
  const takeoffPage = new TakeoffPage();

  beforeAll(async (done) => {
    await login();
    await browser.sleep(1500);
    await estimatesPage.clickOnEstimate('TEST123');
    done();
  })
  const takeoffItems = [
    {
      takeoffListItem: 'Copper, Type L, 95/5 Solder-Chilled Water (Return)', 
      itemDescription: 'Type L Hard Copper Tube PE', 
      size: '1', 
      quantity: 190.00,
    },
    {
      takeoffListItem: 'Copper, Type L, 95/5 Solder-Chilled Water (Return)', 
      itemDescription: 'Type L Hard Copper Tube PE', 
      size: '1', 
      quantity: 110.00,
    }
  ]

  afterAll(async (done) => {
    done();
  })

  it('Test01 - ensure that takeoff items with correct labor unit and values are created for an estimate with mcaa labor unit', async () => {
    await navigateToTicksheetPage();
    // await addTakeoffItem('Copper, Type L, 95/5 Solder-Chilled Water (Return)', 'Type L Hard Copper Tube PE', '1', 189);
    // await addTakeoffItem('Copper, Type L, 95/5 Solder-Chilled Water (Return)', ' Type L Hard Copper Tube PE', '1', 110.00);
    await addMultipleTakeoffItems(takeoffItems);
    await takeoffPage.navigateToSummaryPage();
  });
});

