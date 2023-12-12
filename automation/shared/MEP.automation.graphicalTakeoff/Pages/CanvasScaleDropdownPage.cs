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

    private By _byCalibrateDrawingScaleButton = By.Id("btnCalibrateDrawingButton");
    private By _byCanvasScaleDropdown = By.CssSelector("[class=\"ng-arrow-wrapper\"]");
    private By _byExpandedScaleListCanvas = By.CssSelector("[class=\"ng-option-label\"]");

    #endregion By Locators

    #region Methods

    public void ClickCalibrateDrawingScaleButton() => ActionsHelper.Click(_byCalibrateDrawingScaleButton);

    public void ClickCanvasScaleDropdown() => ActionsHelper.Click(_byCanvasScaleDropdown, index: 0);

    public void ClickSpecificScaleInCanvasDropdown(string drawingScale) => ActionsHelper.ClickOnEqualText(_byExpandedScaleListCanvas, drawingScale);

    #endregion Methods
  }
}
