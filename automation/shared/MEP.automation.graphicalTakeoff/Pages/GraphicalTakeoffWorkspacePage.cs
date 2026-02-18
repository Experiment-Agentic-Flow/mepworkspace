using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace MEP.automation.graphicalTakeoff.Pages
{
  public class GraphicalTakeoffWorkspacePage : BasePageModel
  {
    private WebDriverManager _webDriverManager;

    public GraphicalTakeoffWorkspacePage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }

    #region By Locators

    private By _byCalibratedOptionSidePanel = By.Id("annotationDetailsCalibrateDrawing");
    private By _byCalibrateWorkspaceDistanceInputField = By.CssSelector("#paneInput");
    private By _byCalibrateWorkspaceScaleDialog = By.CssSelector("mep-calibrate-scale .docked-pane");
    private By _byCreateWorkspaceCombobox = By.CssSelector("[class=\"dx-item-content dx-list-item-content\"]");
    private By _byCreateWorkspaceModalDialog = By.Id("createWorkspaceForm");
    private By _byCreateWorkspaceNameInputField = By.Id("createWorkspaceNameInput");
    private By _byCreateWorkspaceSaveButton = By.Id("createWorkspaceSaveButton");
    private By _byCreateWorkspaceScaleDropdown = By.Id("createWorkspaceScaleInput");
    private By _byCustomWorkspaceImperialScale = By.XPath("//span[contains(.,concat('1/32\"',\" = 1'\"))]");
    private By _byCustomWorkspaceMetricScale = By.XPath("//span[contains(.,'1 : 2500')]");
    private By _bySetCalibratedScaleButton = By.Id("pane-button-primary");
    private By _byUpdateWorkspaceImperialScale = By.CssSelector("div:nth-of-type(19) > span");
    private By _byUpdateWorkspaceMetricScale = By.CssSelector(".scroll-host div:nth-of-type(13) > span");
    private By _byUpdateWorkspaceScaleDropdown = By.Id("updateWorkspaceScaleInput");
    private By _byExpandedWsScaleDropdown = By.CssSelector("class=\"ng-dropdown-panel-items scroll-host\"");

    #endregion By Locators

    #region Methods

    public void ClickCalibratedOptionSidePanel() => ActionsHelper.Click(_byCalibratedOptionSidePanel);

    public void ClickCalibratedScaleInDropdown(string calibratedScale) => ActionsHelper.ClickOnEqualText(_byCreateWorkspaceCombobox, calibratedScale);

    public void ClickCreateWorkspaceSaveButton() => ActionsHelper.Click(_byCreateWorkspaceSaveButton);

    public void ClickCreateWorkspaceScaleDropdown() => ActionsHelper.Click(_byCreateWorkspaceScaleDropdown);

    public void ClickCustomWorkspaceImperialScale() => ActionsHelper.Click(_byCustomWorkspaceImperialScale);

    public void ClickCustomWorkspaceMetricScale() => ActionsHelper.Click(_byCustomWorkspaceMetricScale);

    public void ClickSetCalibratedScaleButton() => ActionsHelper.Click(_bySetCalibratedScaleButton);

    public void ClickUpdateWorkspaceImperialScale() => ActionsHelper.Click(_byUpdateWorkspaceImperialScale);

    public void ClickUpdateWorkspaceMetricScale() => ActionsHelper.Click(_byUpdateWorkspaceMetricScale);

    public void ClickUpdateWorkspaceScaleDropdown() => ActionsHelper.Click(_byUpdateWorkspaceScaleDropdown);

    public void SendKeysCalibrateWorkspaceDistanceInputField(string distance)
    {
      ActionsHelper.Clear(_byCalibrateWorkspaceDistanceInputField);
      ActionsHelper.SendKeys(_byCalibrateWorkspaceDistanceInputField, distance);
    }

    public void SendKeysCreateWorkspaceNameField(string name)
    {
      ActionsHelper.Clear(_byCreateWorkspaceNameInputField);
      ActionsHelper.SendKeys(_byCreateWorkspaceNameInputField, name);
    }

    public void WaitForInvisibilityOfCalibrateWorkspaceScaleModal() => WaitHelper.WaitUntilElementIsInvisible(_byCalibrateWorkspaceScaleDialog);

    public void WaitForInvisibilityOfCreateWorkspaceModal() => WaitHelper.WaitUntilElementIsInvisible(_byCreateWorkspaceModalDialog);

    public void WaitForVisibilityOfCalibrateWorkspaceScaleModal() => WaitHelper.WaitUntilElementIsVisible(_byCalibrateWorkspaceScaleDialog);

    public void WaitForVisibilityOfCreateWorkspaceModal() => WaitHelper.WaitUntilElementIsVisible(_byCreateWorkspaceModalDialog);

    public void WaitForVisibilityOfCreateWorkspaceSaveButton() => WaitHelper.WaitUntilElementIsVisible(_byCreateWorkspaceSaveButton);

    public void WaitForUpdateWorkspaceScaleDropdownClick() => WaitHelper.WaitUntilElementIsClickable(_byUpdateWorkspaceScaleDropdown);

    public void WaitForExpandedWsScaleDropdown() => WaitHelper.WaitUntilElementIsVisible(_byExpandedWsScaleDropdown);

    #endregion Methods
  }
}
