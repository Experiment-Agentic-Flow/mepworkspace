using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace MEP.automation.graphicalTakeoff.Pages
{
  public class CanvasScaleDropdownPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;

    public CanvasScaleDropdownPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    { _webDriverManager = WebDriverManager; }

    #region By Locators

    private By _byCalibrateDrawingScaleButton = By.Id("calibrateDrawingButton");
    private By _byCanvasScaleDropdown = By.CssSelector("[class=\"ng-arrow-wrapper\"]");
    private By _byCanvasScaleDropdownText = By.CssSelector(".ng-select-container .ng-value-container .ng-value .scale-label span");
    private By _byExpandedScaleListCanvas = By.CssSelector("[class=\"ng-option-label\"]");

    #endregion By Locators

    #region Methods

    public void ClickCalibrateDrawingScaleButton() => ActionsHelper.Click(_byCalibrateDrawingScaleButton);

    public void ClickCanvasScaleDropdown() => ActionsHelper.Click(_byCanvasScaleDropdown, index: 0);

    public void ClickSpecificScaleInCanvasDropdown(string drawingScale) => ActionsHelper.ClickOnEqualText(_byExpandedScaleListCanvas, drawingScale);

    public string ReturnCanvasScaleDropdownText() => ActionsHelper.ReturnText(_byCanvasScaleDropdownText);

    #endregion Methods
  }
}
