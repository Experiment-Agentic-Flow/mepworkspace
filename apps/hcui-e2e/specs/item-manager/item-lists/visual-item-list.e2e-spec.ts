import { CustomerHelper } from '../../../common/helpers/common/customer.helper';
import { NavigationHelper } from '../../../common/helpers/common/navigation.helper';
import { ItemManagerHelper } from '../../../common/helpers/item-manager/item-manager.helper';
import * as CompanySettingsResources from '../../../common/resources/company-settings/company-settings.resources.json';
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';
import { ModalValidation } from '../../../common/validation/item-manager/modal.validation';
import { LeftHandMenuPage } from '../../../page-models/common/left-hand-menu.page';

describe('Visual Elements: Add New Item List Modal', () => {
  const _customerHelper = new CustomerHelper();
  const _navigationHelper = new NavigationHelper();

  beforeAll(async () => {
    if (!(await _customerHelper.AreYouOnTheCustomersPage())) {
      await _navigationHelper.ItemManager();
    } else {
      await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.USMech);
      await new LeftHandMenuPage().ClickMyContentLink();
    }
    await new ItemManagerHelper().DisplayAddNewItemListModal();
  });

  afterAll(async () => {
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
  });

  it('Test01 Modal window contains all visual elements', async () => {
    await new ModalValidation().IsAddNewItemListModalComplete();
  });
});
