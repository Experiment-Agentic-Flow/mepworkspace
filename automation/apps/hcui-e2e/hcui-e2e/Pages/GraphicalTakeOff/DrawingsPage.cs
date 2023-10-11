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

    private By _byNonActivatedScalesComboBox = By.CssSelector("[data-test-row='0'][title='No Scale Selected']");
    private By _byScaleDropdown = By.CssSelector(".dx-texteditor-container [aria-label=\"Select\"]");
    private By _byScalesCombobox = By.CssSelector("[class=\"dx-item-content dx-list-item-content\"]");
    private By _byCanvasScaleDropdown = By.CssSelector("[class=\"ng-arrow-wrapper\"]");
    private By _bySelectCanvasScaleFromList = By.CssSelector("[class=\"ng-option ng-star-inserted\"]");

    #endregion By Locators

    #region Methods

    public void ClickDrawingScaleDropdownByIndex(int index) => ActionsHelper.Click(_byScaleDropdown, index: index);

    public void ClickNonActivatedScalesComboBox()
    {
      try
      {
        ActionsHelper.Click(_byNonActivatedScalesComboBox);
      }
      catch (System.Exception)
      {
        ActionsHelper.Click(_byNonActivatedScalesComboBox);
      }
    }

    public void ClickSpecificScaleInDropdown(string drawingScale) => ActionsHelper.ClickOnEqualText(_byScalesCombobox, drawingScale);

    public void MoveToScaleDropdown() => ActionsHelper.MoveToLastElement(_byScalesCombobox);

    public void ClickCanvasScaleDropdownByIndex(int index) => ActionsHelper.Click(_byCanvasScaleDropdown, index: index);

    public void MoveDownCanvasScaleDropdown() => ActionsHelper.MoveToLastElement(_bySelectCanvasScaleFromList);

    public void ClickSpecficCanvasScaleInDropdown(string drawingScale) => ActionsHelper.ClickOnEqualText(_bySelectCanvasScaleFromList, drawingScale);

    #endregion Methods
  }
}
