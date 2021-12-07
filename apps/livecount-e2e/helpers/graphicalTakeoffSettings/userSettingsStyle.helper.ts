import { browser } from 'protractor';
import { EventHandler } from '../../../hcui-e2e/common/handlers/event-handler';
import { NavigationHelper } from '../../../hcui-e2e/common/helpers/common/navigation.helper';
import { UserSettingsHelper } from '../../helpers/graphicalTakeoffSettings/userSettings.helper';
import { UserSettingsStylePage } from '../../page-models/userSettingsStyle.page';
import * as PagesResources from '../../../hcui-e2e/common/resources/pages/pages.resources.json';

export class UserSettingsStyleHelper {
  constructor() {
    this.EventHandler = new EventHandler();
    this.NavigationHelper = new NavigationHelper();
    this.UserSettingsHelper = new UserSettingsHelper();
    this.UserSettingsStylePage = new UserSettingsStylePage();
  }
  EventHandler: EventHandler;
  NavigationHelper: NavigationHelper;
  UserSettingsHelper: UserSettingsHelper;
  UserSettingsStylePage: UserSettingsStylePage;

  public async CreateStyleWithParameters(
    Name,
    PointStyle,
    LinePattern,
    PointSize,
    StrokeWidth,
    PointText,
    HighLighterWidth,
    Transparency
    ) {
    await this.EventHandler.sendKeys(Name, this.UserSettingsStylePage.NameTextField);
    await this.EventHandler.Click(this.UserSettingsStylePage.PointStyleDropdown);
    await this.EventHandler.SelectValueFromElement(this.UserSettingsStylePage.ItemToSelectInPointStyleDropdown, PointStyle);
    await this.EventHandler.Click(this.UserSettingsStylePage.LinePatternDropdown);
    await this.EventHandler.SelectValueFromElement(this.UserSettingsStylePage.ItemToSelectInLinePatternDropdown, LinePattern);
    await this.EventHandler.sendKeys(PointSize, this.UserSettingsStylePage.PointSizeTextField);
    await this.EventHandler.sendKeys(StrokeWidth, this.UserSettingsStylePage.StrokeWidthTextField);
    await this.EventHandler.sendKeys(PointText, this.UserSettingsStylePage.PointTextTextField);
    await this.EventHandler.sendKeys(HighLighterWidth, this.UserSettingsStylePage.HighlighterWidthTextField);
    await this.UserSettingsStylePage.SetTransparencySliderValue(Transparency)
    await this.UserSettingsStylePage.ClickCreateStyleButtonModal();
  };

  public async DeleteSelectedStyleRow() {
    await this.UserSettingsStylePage.ClickDeleteStyleButton();
    await this.UserSettingsStylePage.ClickConfirmDeleteStyleButton();
  };

  public async NavigateToUserSettingsCreateStyleReturnToCanvas(Name, PointStyle, LinePattern, PointSize, StrokeWidth, PointText, HighLighterWidth, Transparency) {
    await this.UserSettingsHelper.NavigateToUserSettingsClickTab('Styles');
    await this.UserSettingsStylePage.ClickCreateStyleButton();
    await this.CreateStyleWithParameters (
      Name,
      PointStyle,
      LinePattern,
      PointSize,
      StrokeWidth,
      PointText,
      HighLighterWidth,
      Transparency
      ); 
    await browser.sleep(1000);
    await this.NavigationHelper.DirectlyTo(PagesResources.NewGraphicalTakeoff);
  };

  public async ClickStyleRowDeleteStyleRow(index) {
    await this.UserSettingsStylePage.ClickStyleRow(index); 
    await browser.sleep(500);
    await this.DeleteSelectedStyleRow();
    await browser.sleep(1000);
  }

} // end UserSettingsStyleHelper
