import { GraphicalTakeoffSettingsPage } from '../../page-models/graphicalTakeoffSettings.page';
import { HoneycombIndexPage } from '../../../hcui-e2e/src/app/pages/honeycomb-index.page';
import { NavigationHelper } from '../../../hcui-e2e/common/helpers/common/navigation.helper';
import { UserSettingsPage } from '../../page-models/userSettings.page';
import * as PagesResources from '../../../hcui-e2e/common/resources/pages/pages.resources.json';

export class UserSettingsHelper {
  constructor() {
    this.GraphicalTakeoffSettingsPage = new GraphicalTakeoffSettingsPage();
    this.HoneycombIndexPage = new HoneycombIndexPage()
    this.NavigationHelper = new NavigationHelper();
    this.UserSettingsPage = new UserSettingsPage()
  }
  GraphicalTakeoffSettingsPage: GraphicalTakeoffSettingsPage;
  HoneycombIndexPage: HoneycombIndexPage;
  NavigationHelper: NavigationHelper;
  UserSettingsPage: UserSettingsPage;

  public async NavigateToUserSettingsSelectPolarAngle(polarAngleIndex) {
    await this.HoneycombIndexPage.clickUserSettingsButton();
    await this.GraphicalTakeoffSettingsPage.ClickGraphicalTakeoffSettingsLink();
    await this.UserSettingsPage.ClickPolarAnglesRadioButton(polarAngleIndex);
  };

  public async OpenUserSettingsSelectPolarAngleReturnToCanvas(polarAngleIndex) {
    await this.NavigateToUserSettingsSelectPolarAngle(polarAngleIndex);
    await this.NavigationHelper.DirectlyTo(PagesResources.NewGraphicalTakeoff);
  };

} // end UserSettingsHelper
