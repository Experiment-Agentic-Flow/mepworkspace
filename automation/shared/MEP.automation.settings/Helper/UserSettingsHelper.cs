using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.settings.Pages;
using System.Threading;

namespace MEP.automation.settings.Helper
{
  public class UserSettingsHelper
  {
    private WebDriverManager _webDriverManager;
    private UserSettingsPage _userSettingsPage;
    private KeyboardShortcutPage _keyboardShortcutPage;

    public UserSettingsHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _userSettingsPage = new UserSettingsPage(webDriverManager);
      _keyboardShortcutPage = new KeyboardShortcutPage(webDriverManager);
    }

    public void UserSettingsSelectVerticalLength(string verticalLengthType)
    {
      _userSettingsPage.ClickUserSettingsTab();

      bool actionTaken = false;

      switch (verticalLengthType.ToLower())
      {
        case "adders":
          if (!_userSettingsPage.IsAddersRadioButtonSelected())
          {
            _userSettingsPage.ClickAddersRadioButton();
            actionTaken = true;
          }
          break;

        case "elevation":
          if (!_userSettingsPage.IsElevationRadioButtonSelected())
          {
            _userSettingsPage.ClickElevationRadioButton();
            actionTaken = true;
          }
          break;
      }

      if (actionTaken)
      {
        _keyboardShortcutPage.WaitForVisibilityOfToastMessage();
        _keyboardShortcutPage.WaitForInvisibilityOfToastMessage();
      }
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

    public void Click45PolarAngleIfNotAlreadySelected()
    {
      // 1. Check current state
      if (!_userSettingsPage.Is45DegreePolarAngleSelected())
      {
        // 2. Select it only if it's not already selected
        _userSettingsPage.ClickPolarAngleRadioButtonByIndex(4);
        _userSettingsPage.IsUserSettingsPageSavedToasterVisible();
        _userSettingsPage.IsUserSettingsPageSavedToasterInvisible();
      }
    }

    public void SetIgnoreStatePolarModeCounting(bool shouldBeSelected)
    {
      // 1. Check current state 
      bool isSelected = _userSettingsPage.IsSelectedPolarModeCountCheckbox();

      // 2. Only click if the current state is NOT what we want
      if (isSelected != shouldBeSelected)
      {
        _userSettingsPage.ClickPolarModeCountCheckbox();
        _userSettingsPage.IsUserSettingsPageSavedToasterVisible();
        _userSettingsPage.IsUserSettingsPageSavedToasterInvisible();
      }
    }
  }
}
