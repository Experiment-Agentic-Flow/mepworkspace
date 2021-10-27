import { EventHandler } from '../../../hcui-e2e/common/handlers/event-handler';
import { UserSettingsStylePage } from '../../page-models/userSettingsStyle.page';
import { UserSettingsHelper } from './userSettings.helper';
import { UserSettingsPage } from '../../../hcui-e2e/src/libs/authenticate/pages/user-settings.page';

export class UserSettingsStyleHelper {
  constructor() {
    this.EventHandler = new EventHandler();
    this.UserSettingsStylePage = new UserSettingsStylePage();
  }
  EventHandler: EventHandler;
  UserSettingsStylePage: UserSettingsStylePage;

  public async CreateStyleWithParameters(
    Name,
    PointStyle,
    LinePattern,
    PointSize,
    StrokeWidth,
    PointText,
    HighLighterWidth,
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
    await this.UserSettingsStylePage.ClickCreateStyleButtonModal();
  };

  public async DeleteSelectedStyleRow() {
    await this.UserSettingsStylePage.ClickDeleteStyleButton();
    await this.UserSettingsStylePage.ClickConfirmDeleteStyleButton();
  };

} // end UserSettingsStyleHelper
