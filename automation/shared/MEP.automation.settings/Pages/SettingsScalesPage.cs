using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;

namespace MEP.automation.settings.Pages
{
  public class SettingsScalesPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;

    public SettingsScalesPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }

    #region By Locators

    private By _byCancelNewScaleButtonModal = By.CssSelector(".buttons-section .btn.btn-secondary");
    private By _byConfirmDeleteScaleButton = By.CssSelector(".ngneat-dialog-content #modalSubmit");
    private By _byCreateNewScaleButton = By.Id("createButton");
    private By _byCreateNewScaleButtonModal = By.CssSelector(".buttons-section .btn.btn-primary");
    private By _byCustomScaleName = By.CssSelector("div[title='AutoScale']");
    private By _byDeleteScaleButton = By.Id("deleteButton");
    private By _byDuplicateScaleError = By.CssSelector("[class=\"theme-input-error-message\"]");
    private By _byScaleDrawingLengthTextField = By.CssSelector("[formcontrolname=\"drawingLength\"]");
    private By _byScaleDropdownArrow = By.CssSelector("[class=\"ng-arrow-wrapper\"]");
    private By _byScaleDropdownOptions = By.CssSelector("div[role='listbox']");
    private By _byScaleNameTextField = By.CssSelector("[formcontrolname=\"name\"]");
    private By _byScaleScreenLengthTextField = By.CssSelector("[formcontrolname=\"screenLength\"]");
    private By _byScalesListDrawingLength = By.CssSelector("[data-test-field=\"drawingLength\"]");
    private By _byScalesListName = By.CssSelector("[data-test-field=\"name\"]");
    private By _byScalesListScreenLength = By.CssSelector("[data-test-field=\"screenLength\"]");
    private By _byScalesListSearchField = By.CssSelector("[aria-label='Search in the data grid']");
    private By _bySettingsScalesShortcutsLink = By.CssSelector("[class=\"navigation-link\"]");

    private By _byMeasurementOption(string unit) => By.XPath($"//div[contains(@class, 'ng-option')]//span[text()='{unit}']");

    #endregion By Locators

    public void ClickCancelNewScaleButtonModal() => ActionsHelper.Click(_byCancelNewScaleButtonModal);

    public void ClickConfirmDeleteScaleButton() => ActionsHelper.Click(_byConfirmDeleteScaleButton);

    public void ClickCreateNewScaleButton() => ActionsHelper.Click(_byCreateNewScaleButton);

    public void ClickCreateNewScaleButtonModal() => ActionsHelper.Click(_byCreateNewScaleButtonModal);

    public void WaitForInvisiblityCreateNewScaleModalButton() => WaitHelper.WaitUntilElementIsInvisible(_byCreateNewScaleButtonModal);

    public void ClickCustomLcnScale() => ActionsHelper.Click(_byScalesListName);

    public void IsCustomLncScaleClickable() => WaitHelper.WaitUntilElementIsClickable(_byCustomScaleName);

    public void ClickDeleteScaleButton() => ActionsHelper.Click(_byDeleteScaleButton);

    public void ClickDrawingLengthUnitsDropdownArrow() => ActionsHelper.Click(_byScaleDropdownArrow, 1);

    public void ClickScalesShortcutsLink() => ActionsHelper.Click(_bySettingsScalesShortcutsLink, 2);

    public void ClickScreenLengthUnitsDropdownArrow() => ActionsHelper.Click(_byScaleDropdownArrow, 0);

    public void IsCreateScaleDialogVsible() => WaitHelper.WaitUntilElementIsVisible(_byScaleNameTextField);

    public bool IsCustomScaleVisible() => ActionsHelper.IsElementVisible(_byCustomScaleName, 2000);
    public bool IsCustomScaleInvisible() => ActionsHelper.IsElementInvisible(_byCustomScaleName, 2000);

    public void IsScaleNameFieldEnabled() => ActionsHelper.IsElementEnabled(_byScaleNameTextField);

    public string ReturnDuplicateScaleError() => ActionsHelper.ReturnText(_byDuplicateScaleError);

    public string ReturnScaleDrawingLengthFirstRowList() => ActionsHelper.ReturnText(_byScalesListDrawingLength);

    public string ReturnScaleNameFirstRowList() => ActionsHelper.ReturnText(_byScalesListName);

    public string ReturnScaleScreenLengthFirstRowList() => ActionsHelper.ReturnText(_byScalesListScreenLength);

    public void SelectMeasurementUnit(string unit)
    {
      var optionLocator = _byMeasurementOption(unit);
      ActionsHelper.Click(optionLocator);
    }

    public void SendKeysDrawingLengthField(string drawingLength) => ActionsHelper.SendKeys(_byScaleDrawingLengthTextField, drawingLength);

    public void SendKeysScaleListSearchField(string scaleName) => ActionsHelper.SendKeys(_byScalesListSearchField, scaleName);

    public void SendKeysScaleNameField(string scaleName) => ActionsHelper.SendKeys(_byScaleNameTextField, scaleName);

    public void SendKeysScreenLengthField(string screenLength) => ActionsHelper.SendKeys(_byScaleScreenLengthTextField, screenLength);
  }
}
