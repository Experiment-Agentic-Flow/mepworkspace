using MEP.automation.core;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;

namespace MEP.automation.graphicalTakeoff.Pages
{
  public class CanvasDrawingDropdownPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    public CanvasDrawingDropdownPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    { _webDriverManager = WebDriverManager; }

    // By Elements
    private By _byCanvasDrawingDropdown = By.CssSelector("[class=\"ng-arrow-wrapper\"]");
    private By _byExpandedListDrawingName = By.ClassName("drawing-option-name");

    // IReadOnlyCollection<IWebElement> elements
    private IReadOnlyCollection<IWebElement> CanvasDrawingDropdown => WebDriver.FindElements(_byCanvasDrawingDropdown);
    private IReadOnlyCollection<IWebElement> ExpandedListDrawingName => WebDriver.FindElements(_byExpandedListDrawingName);

    //Methods
    public void ClickCanvasDrawingByIndex(int index) => ActionsHelper.Click(ExpandedListDrawingName.ElementAt(index));
    public void ClickDrawingDropdown() => ActionsHelper.Click(CanvasDrawingDropdown.ElementAt(0));
  }
}
