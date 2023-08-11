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
    private By _byDebugToolsButton = By.Id("canvasToolDebugTool");
    private By _byLinkExistingTakeoffAnnotationButton = By.ClassName("theme-button-primary");
    private By _byTakeoffIdTextField = By.XPath("//*[@id=\"debugToolSidePanelContainer\"]//label[contains(.,'takeoffId:')]//input");
    private By _byTakeoffModeCombobox = By.CssSelector("[class=\"ng-option-label\"]");
    private By _byTakeoffModeDropdown = By.CssSelector("#debugToolSidePanelContainer div.panel-content ng-select .ng-arrow-wrapper");

    #endregion By Locators

    #region Methods

    public void ClearTakeoffIdField() => ActionsHelper.Clear(_byTakeoffIdTextField);

    public void ClickAddTakeoffButton() => ActionsHelper.Click(_byAddTakeoffButton);

    public void ClickDebugToolsButton() => ActionsHelper.Click(_byDebugToolsButton);

    public void ClickLinkExistingTakeoffAnnotationButton() => ActionsHelper.Click(_byLinkExistingTakeoffAnnotationButton, index: 1);

    public void ClickSpecificRecordTakeoffModeCombobox(string takeoffMode) => ActionsHelper.ClickOnEqualText(_byTakeoffModeCombobox, takeoffMode);

    public void ClickTakeoffModeDropdown() => ActionsHelper.Click(_byTakeoffModeDropdown, index: 3);

    public void SendKeysTakeoffIdField(string takeoffId) => ActionsHelper.SendKeys(_byTakeoffIdTextField, takeoffId);

    #endregion Methods
  }
}
