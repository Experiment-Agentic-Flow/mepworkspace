using MEP.automation.core;
using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class CanvasKeyboardShortcutsHelper
  {
    private readonly Actions _actions;
    private WebDriverManager _webDriverManager;

    public CanvasKeyboardShortcutsHelper(WebDriverManager WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
      _actions = new Actions(_webDriverManager.WebDriver);
    }

    public void AddToRunDefaultKeyboardShortcut()
    {
      _actions.Reset();
      _actions.KeyDown(Keys.Control).SendKeys("a").KeyUp(Keys.Control).Perform();
    }

    public void DisconnectedDefaultKeyboardShortcut()
    {
      _actions.Reset();
      _actions.KeyDown("g").Perform();
    }

    public void ToggleVerticalTakeoffShortcut()
    {
      _actions.Reset();
      _actions.SendKeys(Keys.Space).Perform();
    }

    public void UncountDefaultShortcutKeyDown()
    {
      _actions.Reset();
      _actions.KeyDown(Keys.Shift).Perform();
    }

    public void UncountDefaultShortcutKeyUp()
    {
      _actions.Reset();
      _actions.KeyUp(Keys.Shift).Perform();
    }

    public void UndoDefaultKeyboardShortcut()
    {
      _actions.Reset();
      _actions.KeyDown(Keys.Control).SendKeys("z").KeyUp(Keys.Control).Perform();
    }
  }
}
