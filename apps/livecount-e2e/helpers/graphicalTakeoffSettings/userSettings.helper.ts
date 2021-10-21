import { browser } from 'protractor';
import { NavigationHelper } from '../../../hcui-e2e/common/helpers/common/navigation.helper';
import { UserSettingsPage } from '../../page-models/userSettings.page';
import * as PagesResources from '../../../hcui-e2e/common/resources/pages/pages.resources.json';

export class UserSettingsHelper {
  constructor() {
    this.NavigationHelper = new NavigationHelper();
    this.UserSettingsPage = new UserSettingsPage();
    
  }
  UserSettingsPage: UserSettingsPage;
  NavigationHelper: NavigationHelper;

  public async NavigateToUserSettingsSelectPolarAngleReturnToCanvas(PolarAngleIndex) {
    await this.NavigationHelper.DirectlyTo(PagesResources.Settings);
    await this.UserSettingsPage.ClickPolarAnglesRadioButton(PolarAngleIndex);
    await browser.sleep(1000);
    await this.NavigationHelper.DirectlyTo(PagesResources.NewGraphicalTakeoff);
  }
} // end UserSettingsHelper
