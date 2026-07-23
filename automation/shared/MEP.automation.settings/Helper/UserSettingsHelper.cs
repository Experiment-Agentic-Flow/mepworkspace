using MEP.automation.core;
using MEP.automation.settings.Pages;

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

    public void ClickAngleIntervalOptionIfNotAlreadySelected(string degreeText)
    {
      // 1. Check current state
      if (!_userSettingsPage.IsAngleIntervalSelected(degreeText))
      {
        // 2. Select it only if it's not already selected
        _userSettingsPage.ClickAngleIntervalDropdown();
        _userSettingsPage.WaitForAngleIntervalDropdownOptions(degreeText);
        _userSettingsPage.ClickAngleIntervalOption(degreeText);
        _userSettingsPage.IsUserSettingsPageSavedToasterVisible();
        _userSettingsPage.IsUserSettingsPageSavedToasterInvisible();
      }
    }

    public void SetIgnoreStatePolarModeCounting(bool shouldBeSelected)
    {
      if (_userSettingsPage.SetPolarModeCountCheckboxIfNotAlreadySet(shouldBeSelected))
      {
        _userSettingsPage.IsUserSettingsPageSavedToasterVisible();
        _userSettingsPage.IsUserSettingsPageSavedToasterInvisible();
      }
    }
  }
}
