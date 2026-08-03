using DocumentFormat.OpenXml.Bibliography;
using MEP.automation.core;
using OpenQA.Selenium;
using System;

namespace liveCount_e2e.Pages.AutomatedTakeoff
{
  public class AutomatedTakeoffPage : BasePageModel
  {
    public AutomatedTakeoffPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By Locators

    private By _byAutomatedTakeoffScanSchedulesIcon = By.CssSelector("#scan-schedules-icon");
    private By _byConfirmSelectionButton = By.CssSelector("#confirm-selection");
    private By _byDoneProcessSchedulesButton = By.CssSelector("#processSchedulesButton");
    private By _bySelectAllSymbolCategoriesCheckbox = By.CssSelector("[data-test-id='select-all-symbol-categories-checkbox']");
    private By _byListPreviewTitle = By.CssSelector(".schedule-name");
    private By _bySelectDrawingScanSchedules = By.CssSelector(".img-border");
    private By _byScanSchedulesZoomOutButton = By.CssSelector("#canvasLassoToolbar [data-test-id='canvasToolZoomOut']");
    private By _byToasterMessageBox = By.CssSelector(".dx-toast-message");

    #endregion By Locators

    #region Methods

    public void ClickAutomatedTakeoffScanSchedulesIcon() => ActionsHelper.Click(_byAutomatedTakeoffScanSchedulesIcon);
    public void ClickConfirmSelectionButton() => ActionsHelper.Click(_byConfirmSelectionButton);
    public void ClickDoneProcessSchedulesButton() => ActionsHelper.Click(_byDoneProcessSchedulesButton);
    public void ClickSelectDrawingScanSchedules(int index = 0) => ActionsHelper.Click(_bySelectDrawingScanSchedules, index: index);
    public void ClickScanSchedulesZoomOutButton() => ActionsHelper.Click(_byScanSchedulesZoomOutButton);

    public void DeselectAllGenericSymbolRecognitionCheckboxes()
    {
      ActionsHelper.Click(_bySelectAllSymbolCategoriesCheckbox);
    }

    public string ReturnTextListPreviewTitle() => ActionsHelper.ReturnText(_byListPreviewTitle);

    public string ReturnTextToasterMessageBox() => ActionsHelper.ReturnText(_byToasterMessageBox);

    public void WaitForVisibilityOfListPreviewTitle() => WaitHelper.WaitUntilElementIsVisible(_byListPreviewTitle);

    public void WaitForVisibilityOfToasterMessageBox() => WaitHelper.WaitUntilElementIsVisible(_byToasterMessageBox);

    public void WaitUntilDrawingScanScheduleIsClickable()
    {
      WaitHelper.WaitUntilElementIsVisible(_bySelectDrawingScanSchedules, 30000);
      WaitHelper.WaitUntilElementIsClickable(_bySelectDrawingScanSchedules, 30000);
    }

    public void WaitUntilGenericSymbolRecognitionCheckboxesLoaded()
    {
      WaitHelper.WaitUntilElementIsVisible(_bySelectAllSymbolCategoriesCheckbox, 30000);
      WaitHelper.WaitUntilElementIsClickable(_bySelectAllSymbolCategoriesCheckbox, 30000);
    }

    public void WaitUntilScanSchedulesZoomOutButtonIsClickable() => WaitHelper.WaitUntilElementIsClickable(_byScanSchedulesZoomOutButton);

    #endregion Methods

  }
}
