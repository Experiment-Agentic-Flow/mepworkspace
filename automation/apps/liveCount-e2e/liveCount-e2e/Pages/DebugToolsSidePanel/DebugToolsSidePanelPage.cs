using DocumentFormat.OpenXml.Office.CoverPageProps;
using DocumentFormat.OpenXml.Wordprocessing;
using MEP.automation.core;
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
    private By _byDebugToolsButton = By.CssSelector("button[data-test-id='canvasDebugTool']");
    private By _byDisableTakeoffEditingButton = By.XPath("//button[.='disableTakeoffEditing']");
    private By _byDrawNewlinkedButton = By.CssSelector("div#toggle-draw-new-annotation > button:nth-child(1)");
    private By _byEnableTakeoffEditingButton = By.XPath("//button[.='enableTakeoffEditing']");
    private By _byFilterAnnotationsByIdButton = By.XPath("//button[.='filterAnnotationsByTakeoffIds']");
    private By _byLinkExistingAnnotationButton = By.CssSelector("[data-test-id = \"linkToEstimatingButton\"]");
    private By _bySelectExistingButton = By.CssSelector("div#toggle-draw-new-annotation > button:nth-child(2)");
    private By _bySelectTakeoffButton = By.XPath("//button[.='selectTakeoffs']");
    private By _byTakeoffDescriptionTextField = By.XPath("//*[@id=\"debugToolSidePanelContainer\"]//label[contains(.,'description:')]//input");
    private By _byTakeoffIdTextField = By.XPath("//*[@id=\"debugToolSidePanelContainer\"]//label[contains(.,'takeoffId:')]//input");
    private By _byTakeoffModeCombobox = By.CssSelector("[class=\"ng-option-label\"]");
    private By _byTakeoffModeDropdown = By.CssSelector("div.ng-select-container.ng-has-value span.ng-arrow-wrapper");
    private By _byUnlinkTakeoffAnnotationButton = By.XPath("//button[.='unlinkTakeoff']");
    private By _byUpdateDescriptionButton = By.XPath("//button[.='updateDescriptionByTakeoffIds']");
    private By _byToggleContainer = By.Id("toggle-draw-new-annotation");
    #endregion By Locators

    #region Methods

    public void ClearTakeoffIdField() => ActionsHelper.Clear(_byTakeoffIdTextField);

    public void ClickAddTakeoffButton() => ActionsHelper.Click(_byAddTakeoffButton);

    public void ClickDebugToolsButton() => ActionsHelper.Click(_byDebugToolsButton);

    public void ClickDisableTakeoffEditingButton() => ActionsHelper.Click(_byDisableTakeoffEditingButton);

    public void ClickDrawNewButton(double maxWaitMs = 1000) => ActionsHelper.Click(_byDrawNewlinkedButton, maxWaitMs: maxWaitMs);

    public bool IsDrawNewButtonEnabled(double maxWaitMs = 1000) => ActionsHelper.IsElementEnabled(_byDrawNewlinkedButton, maxWaitMs: maxWaitMs);

    public void ClickToggleContainer() => ActionsHelper.Click(_byToggleContainer);

    public void ClickEnableTakeoffEditingButton() => ActionsHelper.Click(_byEnableTakeoffEditingButton);

    public void ClickFilterAnnotationsByIdButton() => ActionsHelper.Click(_byFilterAnnotationsByIdButton);

    public void ClickLinkExistingAnnotationButton() => ActionsHelper.Click(_byLinkExistingAnnotationButton);

    public void ClickSelectExistingButton() => ActionsHelper.Click(_bySelectExistingButton);

    public bool IsSelectExistingButtonDisabled() => !ActionsHelper.IsElementEnabled(_bySelectExistingButton);

    public void ClickSelectTakeoffButton() => ActionsHelper.Click(_bySelectTakeoffButton);

    public void ClickSpecificRecordTakeoffModeCombobox(string takeoffMode) => ActionsHelper.ClickOnEqualText(_byTakeoffModeCombobox, takeoffMode);

    public void ClickTakeoffModeDropdown() => ActionsHelper.Click(_byTakeoffModeDropdown, 3);

    public void ClickUnlinkTakeoffAnnotationButton() => ActionsHelper.Click(_byUnlinkTakeoffAnnotationButton);

    public void ClickUpdateDescriptionButton() => ActionsHelper.Click(_byUpdateDescriptionButton);

    public string ReturnCanvasDisabledAlertText() => ActionsHelper.ReturnText(_byCanvasDisabledAlert);

    public void SendKeysDescriptionField(string description) => ActionsHelper.SendKeys(_byTakeoffDescriptionTextField, description);

    public void SendKeysTakeoffIdField(string takeoffId) => ActionsHelper.SendKeys(_byTakeoffIdTextField, takeoffId);

    #endregion Methods
  }
}
