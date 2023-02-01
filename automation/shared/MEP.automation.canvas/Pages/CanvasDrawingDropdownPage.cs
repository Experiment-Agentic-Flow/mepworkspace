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

    #region By Locators
    private By _byActiveDrawingName = By.CssSelector("[class=\"ng-select-container ng-has-value\"]");
    private By _byCanvasDrawingDropdown = By.CssSelector("[class=\"ng-arrow-wrapper\"]");
    private By _byExpandedListDrawingName = By.ClassName("drawing-option-name");
    #endregion

    // IReadOnlyCollection<IWebElement> elements
    private IReadOnlyCollection<IWebElement> ActiveDrawingName => WebDriver.FindElements(_byActiveDrawingName);
    private IReadOnlyCollection<IWebElement> CanvasDrawingDropdown => WebDriver.FindElements(_byCanvasDrawingDropdown);
    private IReadOnlyCollection<IWebElement> ExpandedListDrawingName => WebDriver.FindElements(_byExpandedListDrawingName);

    #region Methods
    public void ClickCanvasDrawingByIndex(int index) => ActionsHelper.Click(ExpandedListDrawingName.ElementAt(index));
    public void ClickDrawingDropdown() => ActionsHelper.Click(CanvasDrawingDropdown.ElementAt(0));
    public string GetTextActiveDrawingName() => ActionsHelper.ReturnText(ActiveDrawingName.ElementAt(0), _byActiveDrawingName);
    #endregion
  }
}
