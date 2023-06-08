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
    private By _byExpandedCanvasScaleDropdown = By.CssSelector("[class=\"ng-dropdown-panel ng-select-bottom\"]");
    private By _bySecondaryDrawingWindowDropdownButton = By.CssSelector("[class=\"ticons ticons-launch\"]");

    #endregion

    #region Methods

    public void ClickCanvasDrawingByIndex(int index) => ActionsHelper.Click(_byExpandedListDrawingName, index: index);
    public void ClickDrawingDropdown() => ActionsHelper.Click(_byCanvasDrawingDropdown, index: 0);
    public void ClickDrawingDropdownSecondaryDrawingWindowButton(int index) => ActionsHelper.Click(_bySecondaryDrawingWindowDropdownButton, index: index);
    public string GetTextActiveDrawingName() => ActionsHelper.ReturnText(_byActiveDrawingName, index: 0 );
    public void WaitForInvisibilityOfExpandedCanvasScaleDropdown() => ActionsHelper.IsElementInvisible(_byExpandedCanvasScaleDropdown);

    #endregion
  }
}
