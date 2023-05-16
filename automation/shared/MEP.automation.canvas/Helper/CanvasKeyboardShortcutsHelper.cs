using MEP.automation.core;
using OpenQA.Selenium.Interactions;
using OpenQA.Selenium;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class CanvasKeyboardShortcutsHelper
  {
    private WebDriverManager _webDriverManager;

    public CanvasKeyboardShortcutsHelper(WebDriverManager WebDriverManager)
    {
      _webDriverManager = WebDriverManager;

    }

    public void AddToRunDefaultKeyboardShortcut()
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.KeyDown(Keys.LeftControl).SendKeys("a").KeyUp(Keys.LeftControl).Perform();
    }

    public void UndoDefaultKeyboardShortcut()
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.KeyDown(Keys.LeftControl).SendKeys("z").KeyUp(Keys.LeftControl).Perform();
    }

    public void ToggleVerticalTakeoffShortcut()
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.SendKeys(Keys.Space).Perform();
    }

    public void UncountDefaultShortcutKeyDown()
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.KeyDown(Keys.Shift).Perform();
    }

    public void UncountDefaultShortcutKeyUp()
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.KeyUp(Keys.Shift).Perform();
    }

  }
}
