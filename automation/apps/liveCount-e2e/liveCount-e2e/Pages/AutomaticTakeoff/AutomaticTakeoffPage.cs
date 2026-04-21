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
    private By _byOutletsReceptaclesCheckboxes = By.CssSelector(".ai-receptacles-section > div:nth-of-type(2) .dx-checkbox-icon");
    private By _bySwitchesSensorsCheckboxes = By.CssSelector(".ai-receptacles-section > div:nth-of-type(3) .dx-checkbox-icon");
    private By _byEmergencyExitSignFixturesCheckboxes = By.CssSelector(".ai-receptacles-section > div:nth-of-type(4) .dx-checkbox-icon");
    private By _byFireAlarmCheckboxes = By.CssSelector(".ai-receptacles-section > div:nth-of-type(5) .dx-checkbox-icon");
    private By _byCommunicationsCheckboxes = By.CssSelector(".ai-receptacles-section > div:nth-of-type(6) .dx-checkbox-icon");
    private By _byMotorsControlsCheckboxes = By.CssSelector(".ai-receptacles-section > div:nth-of-type(7) .dx-checkbox-icon");
    private By _byMotorizedHvacEquipmentCheckboxes = By.CssSelector(".ai-receptacles-section > div:nth-of-type(8) .dx-checkbox-icon");
    private By _byPowerDistributionEquipmentCheckboxes = By.CssSelector(".ai-receptacles-section > div:nth-of-type(9) .dx-checkbox-icon");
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
      var checkboxSelectors = new[]
      {
        _byOutletsReceptaclesCheckboxes,
        _bySwitchesSensorsCheckboxes,
        _byEmergencyExitSignFixturesCheckboxes,
        _byFireAlarmCheckboxes,
        _byCommunicationsCheckboxes,
        _byMotorsControlsCheckboxes,
        _byMotorizedHvacEquipmentCheckboxes,
        _byPowerDistributionEquipmentCheckboxes
      };

      foreach (var checkboxSelector in checkboxSelectors)
      {
        try
        {
          ActionsHelper.Click(checkboxSelector);
        }
        catch (NoSuchElementException)
        {
          // Checkbox not found, continue to next
          continue;
        }
        catch (StaleElementReferenceException)
        {
          // Element became stale, continue to next
          continue;
        }
        catch (ElementNotInteractableException)
        {
          // Element not clickable, continue to next
          continue;
        }
      }
    }

    public string ReturnTextListPreviewTitle() => ActionsHelper.ReturnText(_byListPreviewTitle);

    public string ReturnTextToasterMessageBox() => ActionsHelper.ReturnText(_byToasterMessageBox);

    public void WaitForVisibilityOfListPreviewTitle() => WaitHelper.WaitUntilElementIsVisible(_byListPreviewTitle);

    public void WaitForVisibilityOfToasterMessageBox() => WaitHelper.WaitUntilElementIsVisible(_byToasterMessageBox);

    #endregion Methods

  }
}
