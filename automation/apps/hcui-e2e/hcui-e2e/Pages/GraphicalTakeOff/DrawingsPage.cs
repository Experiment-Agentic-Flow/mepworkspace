using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.GraphicalTakeOff
{
  public class DrawingsPage : BasePageModel
  {
    public DrawingsPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region By Locators

    private By _byNumberOfDrawings = By.Id("total-drawings");
    private By _byScaleDropdown = By.CssSelector("[class=\"scaleSelectionDropdownWrapper dx-template-wrapper\"]");
    private By _byScalesCombobox = By.CssSelector("[class=\"ng-option-label\"]");
    private By _byCanvasScaleDropdown = By.CssSelector("[class=\"ng-arrow-wrapper\"]");
    private By _bySelectCanvasScaleFromList = By.CssSelector("[class=\"ng-option-label\"]");

    #endregion By Locators

    #region Methods

    public void ClickDrawingScaleDropdownByIndex(int index) => ActionsHelper.Click(_byScaleDropdown, index: index);

    public void ClickSpecificScaleInDropdown(string drawingScale) => ActionsHelper.ClickOnEqualText(_byScalesCombobox, drawingScale);

    public void MoveToScaleDropdown() => ActionsHelper.MoveToLastElement(_byScalesCombobox);

    public void ClickCanvasScaleDropdownByIndex(int index) => ActionsHelper.Click(_byCanvasScaleDropdown, index: index);

    public void MoveDownCanvasScaleDropdown() => ActionsHelper.MoveToLastElement(_bySelectCanvasScaleFromList);

    public void ClickSpecficCanvasScaleInDropdown(string drawingScale) => ActionsHelper.ClickOnEqualText(_bySelectCanvasScaleFromList, drawingScale);

    public string ReturnTextforNumberOfDrawings() => ActionsHelper.ReturnText(_byNumberOfDrawings);

    #endregion Methods
  }
}
