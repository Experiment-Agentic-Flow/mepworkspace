using MEP.automation.core.Helpers;
using MEP.automation.settings.Pages;

namespace MEP.automation.settings.Helper
{
  public class KeyboardShortcutsHelper
  {
    #region Private Variables

    private KeyboardShortcutPage _keyboardShortcutPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public KeyboardShortcutsHelper
      (
      KeyboardShortcutPage keyboardShortcutPage,
      WaitHelper waitHelper
      )
    {
      _keyboardShortcutPage = keyboardShortcutPage;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    public void DefineAllCustomShortcuts(string[] customShortcuts)
    {
      var count = _keyboardShortcutPage.ReturnCountOfAllKeyboardShortcuts();
      for (var i = 0; i < count; i++)
      {
        _keyboardShortcutPage.ClickKeyboardShortcutsTextField(i);
        _keyboardShortcutPage.SendKeysKeyboardShortcutsTextField(customShortcuts[i], i);
        _waitHelper.PowerNap();
      }
      _keyboardShortcutPage.ClickSaveButton();
      _waitHelper.PowerNap("large");
    }

    public string[] ReturnTextOfAllCanvasKeyboardShortCuts()
    {
      var count = _keyboardShortcutPage.ReturnCountOfAllCanvasKeyboardShortcuts();
      string[] keyboardShortcut = new string[count];

      for (var i = 0; i < count; i++)
      {
        keyboardShortcut[i] = _keyboardShortcutPage.ReturnTextCanvasKeyboardShortcutListKeyText(i).ToString();
      }
      _keyboardShortcutPage.ClickCanvasKeyboardShortcutListCloseButton();

      _waitHelper.PowerNap("large");
      return keyboardShortcut;
    }

    public string[] ReturnTextOfAllSettingsKeyboardShortCuts()
    {
      var count = _keyboardShortcutPage.ReturnCountOfAllKeyboardShortcuts();
      string[] keyboardShortcut = new string[count];

      for (var i = 0; i < count; i++)
      {
        keyboardShortcut[i] = _keyboardShortcutPage.ReturnTextKeyboardShortcutsTextField(i).ToString();
      }
      _waitHelper.PowerNap("large");
      return keyboardShortcut;
    }
  }
}
