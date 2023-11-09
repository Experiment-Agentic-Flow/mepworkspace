using MEP.automation.core;
using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;

//using MEP.automation.graphicalTakeoff.Pages;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class CanvasKeyboardShortcutsHelper
  {
    private readonly Actions _actions;

    //private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private WebDriverManager _webDriverManager;

    public CanvasKeyboardShortcutsHelper(WebDriverManager WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
      _actions = new Actions(_webDriverManager.WebDriver);
      //_graphicalTakeoffAnnotationPage = new GraphicalTakeoffAnnotationPage(_webDriverManager);
    }

    public void AddToRunDefaultKeyboardShortcut()
    {
      _actions.Reset();
      //_actions.MoveToElement(_graphicalTakeoffAnnotationPage.AnnotationCanvas()).KeyDown(Keys.LeftControl).SendKeys("a").KeyUp(Keys.LeftControl).Build().Perform();
      _actions.KeyDown(Keys.LeftControl).SendKeys("a").KeyUp(Keys.LeftControl).Build().Perform();
    }

    public void DisconnectedDefaultKeyboardShortcut()
    {
      _actions.Reset();
      //_actions.MoveToElement(_graphicalTakeoffAnnotationPage.AnnotationCanvas()).KeyDown("g").Build().Perform();
      _actions.KeyDown("g").Build().Perform();
    }

    public void ToggleVerticalTakeoffShortcut()
    {
      _actions.Reset();
      //_actions.MoveToElement(_graphicalTakeoffAnnotationPage.AnnotationCanvas()).SendKeys(Keys.Space).Build().Perform();
      _actions.SendKeys(Keys.Space).Build().Perform();
    }

    public void UncountDefaultShortcutKeyDown()
    {
      _actions.Reset();
      //_actions.MoveToElement(_graphicalTakeoffAnnotationPage.AnnotationCanvas()).KeyDown(Keys.Shift).Build().Perform();
      _actions.KeyDown(Keys.Shift).Build().Perform();
    }

    public void UncountDefaultShortcutKeyUp()
    {
      _actions.Reset();
      //_actions.MoveToElement(_graphicalTakeoffAnnotationPage.AnnotationCanvas()).KeyUp(Keys.Shift).Build().Perform();
      _actions.KeyUp(Keys.Shift).Build().Perform();
    }

    public void UndoDefaultKeyboardShortcut()
    {
      _actions.Reset();
      //_actions.MoveToElement(_graphicalTakeoffAnnotationPage.AnnotationCanvas()).KeyDown(Keys.LeftControl).SendKeys("z").KeyUp(Keys.LeftControl).Build().Perform();
      _actions.SendKeys("z").KeyUp(Keys.LeftControl).Build().Perform();
    }
  }
}
