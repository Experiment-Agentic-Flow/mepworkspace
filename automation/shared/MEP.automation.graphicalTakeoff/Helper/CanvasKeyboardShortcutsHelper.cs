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
      _actions.KeyDown(Keys.LeftControl).SendKeys("a").KeyUp(Keys.LeftControl).Build().Perform();
    }

    public void DisconnectedDefaultKeyboardShortcut()
    {
      _actions.Reset();
      _actions.KeyDown("g").Build().Perform();
    }

    public void ToggleVerticalTakeoffShortcut()
    {
      _actions.Reset();
      _actions.SendKeys(Keys.Space).Build().Perform();
    }

    public void UncountDefaultShortcutKeyDown()
    {
      _actions.Reset();
      _actions.KeyDown(Keys.Shift).Build().Perform();
    }

    public void UncountDefaultShortcutKeyUp()
    {
      _actions.Reset();
      _actions.KeyUp(Keys.Shift).Build().Perform();
    }

    public void UndoDefaultKeyboardShortcut()
    {
      _actions.Reset();
      _actions.KeyDown(Keys.Control).SendKeys("z").KeyUp(Keys.Control).Build().Perform();
    }
  }
}
