using MEP.automation.core;
using OpenQA.Selenium.Interactions;
using OpenQA.Selenium;
using MEP.automation.graphicalTakeoff.Pages;
using System;
using MEP.automation.core.Helpers;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class CanvasKeyboardShortcutsHelper
  {
    private readonly Actions _actions;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private WebDriverManager _webDriverManager;

    public CanvasKeyboardShortcutsHelper(WebDriverManager WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
      _actions = new Actions(_webDriverManager.WebDriver);
      _graphicalTakeoffAnnotationPage = new GraphicalTakeoffAnnotationPage(_webDriverManager);
    }

    public void AddToRunDefaultKeyboardShortcut()
    {
      _actions.Reset();
      _actions.MoveToElement(_graphicalTakeoffAnnotationPage.AnnotationCanvas()).KeyDown(Keys.LeftControl).SendKeys("a").KeyUp(Keys.LeftControl).Perform();
    }

    public void ToggleVerticalTakeoffShortcut()
    {
      _actions.Reset();
      _actions.MoveToElement(_graphicalTakeoffAnnotationPage.AnnotationCanvas()).SendKeys(Keys.Space).Perform();
    }

    public void UncountDefaultShortcutKeyDown()
    {
      _actions.Reset();
      _actions.MoveToElement(_graphicalTakeoffAnnotationPage.AnnotationCanvas()).KeyDown(Keys.Shift).Perform();
    }

    public void UncountDefaultShortcutKeyUp()
    {
      _actions.Reset();
      _actions.MoveToElement(_graphicalTakeoffAnnotationPage.AnnotationCanvas()).KeyUp(Keys.Shift).Perform();
    }

    public void UndoDefaultKeyboardShortcut()
    {
      _actions.Reset();
      _actions.MoveToElement(_graphicalTakeoffAnnotationPage.AnnotationCanvas()).KeyDown(Keys.LeftControl).SendKeys("z").KeyUp(Keys.LeftControl).Perform();
    }
  }
}
