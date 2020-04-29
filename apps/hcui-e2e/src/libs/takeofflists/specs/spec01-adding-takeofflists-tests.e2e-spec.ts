import { login } from "../../authenticate/utils/login-helper.util";
import { browser } from "protractor";
import { TakeoffListsPage, TakeoffLists } from "../pages/takeofflists.page";
import { createTakeoffList } from "../utils/adding-editing-deleting-takeofflists.util";

describe('Spec01 - Adding takeofflists tests', () => {
  const takeofflistsPage = new TakeoffListsPage();
    
  beforeAll(async (done) => {
    await login();
    await browser.get(browser.baseUrl+'/takeofflists');
    done();
  })

  fit('Test01 - ensure that takeofflists can be added successfully', async () => {
    for(let i=0; i<=34; i++){
      await createTakeoffList('TEST'+i);
    }
    
    expect(await takeofflistsPage.isTakeoffListDisplayed(TakeoffLists.TEST)).toBeTruthy();
  });

  it('Test02 - ensure that newly created takeofflist is selected by default', async () => {
    expect(await takeofflistsPage.isEditNameButtonDisplayed()).toBeTruthy();
    expect(await takeofflistsPage.isDeleteButtonDisplayed()).toBeTruthy();
  });
});

