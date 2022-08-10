using MEP.automation.core;
using MEP.automation.core.Pages;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;

namespace MEP.automation.graphicalTakeoff.Pages
{
  public class CanvasContextMenuPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    public CanvasContextMenuPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }

    // By Elements
    private By _byAddPointContextMenu = By.Id("addPointMenuItem");
    private By _byAddToRunContextMenu = By.Id("addToRunMenuItem");

    // IWebElement elements
    private IWebElement AddPointContext => WebDriver.FindElement(_byAddPointContextMenu);
    private IWebElement AddToRunContext => WebDriver.FindElement(_byAddToRunContextMenu);

    // IReadOnlyCollection<IWebElement> elements

    // Methods
    public void ClickAddPointContext() => ActionsHelper.Click(AddPointContext);
    public void ClickAddToRunContext() => ActionsHelper.Click(AddToRunContext);
  }
}
