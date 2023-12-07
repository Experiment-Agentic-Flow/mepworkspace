using System.Collections.Generic;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Pages.DebugToolsSidePanel
{
  [Binding]
  public class DebugToolsSidePanelPage : BasePageModel
  {
    public DebugToolsSidePanelPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By Locators

    private By _byAddTakeoffButton = By.XPath("//button[.='addTakeoff']");
    private By _byCanvasDisabledAlert = By.CssSelector("[class=\"canvas-alert-text\"]");
    private By _byDebugToolsButton = By.Id("canvasToolDebugTool");
    private By _byDisableTakeoffEditingButton = By.XPath("//button[.='disableTakeoffEditing']");
    private By _byEnableTakeoffEditingButton = By.XPath("//button[.='enableTakeoffEditing']");
    private By _byFilterAnnotationsByIdButton = By.XPath("//button[.='filterAnnotationsByTakeoffIds']");
    private By _byLinkExistingTakeoffAnnotationButton = By.ClassName("theme-button-primary");
    private By _bySelectTakeoffButton = By.XPath("//button[.='selectTakeoffs']");
    private By _byTakeoffIdTextField = By.XPath("//*[@id=\"debugToolSidePanelContainer\"]//label[contains(.,'takeoffId:')]//input");
    private By _byTakeoffModeCombobox = By.CssSelector("[class=\"ng-option-label\"]");
    private By _byTakeoffModeDropdown = By.CssSelector("#debugToolSidePanelContainer div.panel-content ng-select .ng-arrow-wrapper");
    private By _byUnlinkTakeoffAnnotationButton = By.XPath("//button[.='unlinkTakeoff']");

    #endregion By Locators

    #region Methods

    public void ClearTakeoffIdField() => ActionsHelper.Clear(_byTakeoffIdTextField);

    public void ClickAddTakeoffButton() => ActionsHelper.Click(_byAddTakeoffButton);

    public void ClickDebugToolsButton() => ActionsHelper.Click(_byDebugToolsButton);

    public void ClickLinkExistingTakeoffAnnotationButton() => ActionsHelper.Click(_byLinkExistingTakeoffAnnotationButton, index: 1);

    public void ClickSpecificRecordTakeoffModeCombobox(string takeoffMode) => ActionsHelper.ClickOnEqualText(_byTakeoffModeCombobox, takeoffMode);

    public void ClickTakeoffModeDropdown() => ActionsHelper.Click(_byTakeoffModeDropdown);

    public void SendKeysTakeoffIdField(string takeoffId) => ActionsHelper.SendKeys(_byTakeoffIdTextField, takeoffId);

    public void ClickDisableTakeoffEditingButton() => ActionsHelper.Click(_byDisableTakeoffEditingButton);

    public void ClickEnableTakeoffEditingButton() => ActionsHelper.Click(_byEnableTakeoffEditingButton);

    public void ClickFilterAnnotationsByIdButton() => ActionsHelper.Click(_byFilterAnnotationsByIdButton);

    public void ClickSelectTakeoffButton() => ActionsHelper.Click(_bySelectTakeoffButton);

    public void ClickUnlinkTakeoffAnnotationButton() => ActionsHelper.Click(_byUnlinkTakeoffAnnotationButton);

    public string ReturnCanvasDisabledAlertText() => ActionsHelper.ReturnText(_byCanvasDisabledAlert);

    #endregion Methods
  }
}
