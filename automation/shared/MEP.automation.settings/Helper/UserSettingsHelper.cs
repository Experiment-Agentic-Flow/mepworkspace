using MEP.automation.core;
using MEP.automation.settings.Pages;
using System.Threading;

namespace MEP.automation.settings.Helper
{
  public class UserSettingsHelper
  {
    private WebDriverManager _webDriverManager;
    private UserSettingsPage _userSettingsPage;

    public UserSettingsHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _userSettingsPage = new UserSettingsPage(webDriverManager);
    }

    public void UserSettingsSelectVerticalLength(string verticalLengthType)
    {
      _userSettingsPage.ClickUserSettingsTab();

        switch (verticalLengthType)
        {
          case "adders":
          _userSettingsPage.ClickAddersRadioButton();
            break;
          case "elevation":
          _userSettingsPage.ClickElevationRadioButton();
            break;
          default:
            break;
        }
      Thread.Sleep(2000); // small sleep is required for now as waiting for toaster to be present does not work if option to be selected is already selected
    }

    public void Click90DegreePolarIfNotAlreadySelected()
    {
      // 1. Check current state
      if (!_userSettingsPage.Is90DegreePolarAngleSelected())
      {
        // 2. Select it only if it's not already selected
        _userSettingsPage.ClickPolarAngleRadioButtonByIndex(5);
        _userSettingsPage.IsUserSettingsPageSavedToasterVisible();
        _userSettingsPage.IsUserSettingsPageSavedToasterInvisible();
      }
    }
  }
}
