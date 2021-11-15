import { browser } from 'protractor';
import { NavigationHelper } from '../../../hcui-e2e/common/helpers/common/navigation.helper';
import { UserSettingsPage } from '../../page-models/userSettings.page';
import { NewGraphicalTakeoffPage } from '../../../hcui-e2e/page-models/estimates/takeoff/new-graphical-takeoff.page';
import { GraphicalTakeoffSettingsPage } from '../../page-models/graphicalTakeoffSettings.page';
import * as PagesResources from '../../../hcui-e2e/common/resources/pages/pages.resources.json';

export class UserSettingsHelper {
  constructor() {
    this.GraphicalTakeoffSettingsPage = new GraphicalTakeoffSettingsPage()
    this.NavigationHelper = new NavigationHelper();
    this.NewGraphicalTakeoffPage = new NewGraphicalTakeoffPage()
    this.UserSettingsPage = new UserSettingsPage();
  }

  GraphicalTakeoffSettingsPage: GraphicalTakeoffSettingsPage;
  NavigationHelper: NavigationHelper;
  NewGraphicalTakeoffPage: NewGraphicalTakeoffPage
  UserSettingsPage: UserSettingsPage;

  public async NavigateToUserSettingsSelectPolarAngleReturnToCanvas(PolarAngleIndex) {
    await this.NavigationHelper.DirectlyTo(PagesResources.Settings);
    await this.UserSettingsPage.ClickPolarAnglesRadioButton(PolarAngleIndex);
    await browser.sleep(1000);
    await this.NavigationHelper.DirectlyTo(PagesResources.NewGraphicalTakeoff);
  };

  public async NavigateToUserSettingsClickTab(TabName) {
    await this.NavigationHelper.DirectlyTo(PagesResources.Settings);
    await this.GraphicalTakeoffSettingsPage.ClickUserSettingsTab(TabName);
    await browser.sleep(1000);
  };

  public async SetAdderValue(AdderValue) {
    await this.UserSettingsPage.ClickAdderTextField()
    await this.UserSettingsPage.SendKeysAdderTextField(AdderValue)
  };

  public async NavigateToUserSettingsSelectVerticalLengthTypeReturnToCanvas(VerticalType, AdderValue?) {
    await this.NavigationHelper.DirectlyTo(PagesResources.Settings);
    switch (VerticalType) {
      case 'Adders':
        await this.UserSettingsPage.ClickAddersRadioButton();
        await this.SetAdderValue(AdderValue);
        break;
      case 'Elevation':
        await this.UserSettingsPage.ClickElevationRadioButton();
        break;
      default:
        console.log('Vertical Type is invalid !!!' + VerticalType);
      };
    await browser.sleep(2000);
    await this.NavigationHelper.DirectlyTo(PagesResources.NewGraphicalTakeoff);
    await this.NewGraphicalTakeoffPage.ClickAuditTrailButton();  
  };

} // end UserSettingsHelper
