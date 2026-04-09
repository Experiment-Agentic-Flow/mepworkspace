using MEP.automation.core;
using OpenQA.Selenium;

namespace liveCount_e2e.Pages.AutomaticTakeoff
{
  public class AutomaticTakeoffPage : BasePageModel
  {
    public AutomaticTakeoffPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By Locators

    private By _byAutomatedTakeoffScanSchedulesIcon = By.CssSelector("#scan-schedules-icon");
    private By _byConfirmSelectionButton = By.CssSelector("#confirm-selection");
    private By _byDoneProcessSchedulesButton = By.CssSelector("#processSchedulesButton");
    private By _bySelectDrawingScanSchedules = By.CssSelector("img.img-border.img-fill");
    private By _byScanSchedulesZoomOutButton = By.CssSelector("#canvasLassoToolbar [data-test-id='canvasToolZoomOut']");

    #endregion By Locators

    #region Methods

    public void ClickAutomatedTakeoffScanSchedulesIcon() => ActionsHelper.Click(_byAutomatedTakeoffScanSchedulesIcon);
    public void ClickConfirmSelectionButton() => ActionsHelper.Click(_byConfirmSelectionButton);
    public void ClickDoneProcessSchedulesButton() => ActionsHelper.Click(_byDoneProcessSchedulesButton);
    public void ClickSelectDrawingScanSchedules(int index = 0) => ActionsHelper.Click(_bySelectDrawingScanSchedules, index: index);
    public void ClickScanSchedulesZoomOutButton() => ActionsHelper.Click(_byScanSchedulesZoomOutButton);

    #endregion Methods

  }
}
