using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;


namespace MEP.automation.graphicalTakeoff.Pages
{
  public class GraphicalTakeoffWorkspacePage : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    public GraphicalTakeoffWorkspacePage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }
    // By Elements
    private By _byCalibrateWorkspaceDistanceInputField = By.CssSelector("#paneInput");
    private By _byCalibrateWorkspaceScaleDialog = By.Id("calibrationContainer");
    private By _byCreateWorkspaceModalDialog = By.Id("createWorkspaceForm");
    private By _byCreateWorkspaceNameInputField = By.Id("createWorkspaceNameInput");
    private By _byCreateWorkspaceSaveButton = By.Id("createWorkspaceSaveButton");
    private By _byCreateWorkspaceScaleDropdown = By.Id("createWorkspaceScaleInput");
    private By _byCreateWorkspaceCombobox = By.CssSelector("[class=\"dx-item-content dx-list-item-content\"]");
    private By _byCustomWorkspaceImperialScale = By.XPath("//div[@class='dx-scrollview-content']/div[@class='dx-item dx-list-item']/div[.=concat('1/32\"',\" = 1'\")]");
    private By _byCustomWorkspaceMetricScale = By.XPath("//div[@class='dx-scrollview-content']/div[@class='dx-item dx-list-item']/div[.='1 : 2500']");
    private By _bySetCalibratedScaleButton = By.Id("pane-button-primary");
    private By _byUpdateWorkspaceImperialScale = By.CssSelector("div:nth-of-type(19) > span");
    private By _byUpdateWorkspaceScaleDropdown = By.Id("updateWorkspaceScaleInput");
    private By _byUpdateWorkspaceMetricScale = By.CssSelector(".scroll-host div:nth-of-type(13) > span");

    // IReadOnlyCollection<IWebElement> elements
    private IReadOnlyCollection<IWebElement> WorkspaceScalesCombobox => WebDriver.FindElements(_byCreateWorkspaceCombobox);

    // IWebElement elements
    private IWebElement CalibrateWorkspaceDistanceInputField => WebDriver.FindElement(_byCalibrateWorkspaceDistanceInputField);
    private IWebElement CalibrateWorkspaceScaleDialog => WebDriver.FindElement(_byCalibrateWorkspaceScaleDialog);
    private IWebElement CreateWorkspaceNameField => WebDriver.FindElement(_byCreateWorkspaceNameInputField);
    private IWebElement CreateWorkspaceSaveButton => WebDriver.FindElement(_byCreateWorkspaceSaveButton);
    private IWebElement CreateWorkspaceScaleDropdown => WebDriver.FindElement(_byCreateWorkspaceScaleDropdown);
    private IWebElement CustomWorkspaceImperialScale => WebDriver.FindElement(_byCustomWorkspaceImperialScale);
    private IWebElement CustomWorkspaceMetricScale => WebDriver.FindElement(_byCustomWorkspaceMetricScale);
    private IWebElement SetCalibratedScaleButton => WebDriver.FindElement(_bySetCalibratedScaleButton);

    // Methods
    public void ClickCalibratedScaleInDropdown(string calibratedScale) => ActionsHelper.ClickOnMatchingText(WorkspaceScalesCombobox.Last(), calibratedScale, WorkspaceScalesCombobox);
    public void ClickCreateWorkspaceSaveButton() => ActionsHelper.Click(CreateWorkspaceSaveButton);
    public void ClickCreateWorkspaceScaleDropdown() => ActionsHelper.Click(CreateWorkspaceScaleDropdown);
    public void ClickCustomWorkspaceImperialScale() => ActionsHelper.Click(CustomWorkspaceImperialScale);
    public void ClickCustomWorkspaceMetricScale() => ActionsHelper.Click(CustomWorkspaceMetricScale);
    public void ClickSetCalibratedScaleButton() => ActionsHelper.Click(SetCalibratedScaleButton);
    public void ClickUpdateWorkspaceImperialScale() => ActionsHelper.Click(_byUpdateWorkspaceImperialScale);
    public void ClickUpdateWorkspaceScaleDropdown() => ActionsHelper.Click(_byUpdateWorkspaceScaleDropdown);
    public void ClickUpdateWorkspaceMetricScale() => ActionsHelper.Click(_byUpdateWorkspaceMetricScale);
    public void SendKeysCalibrateWorkspaceDistanceInputField(string distance) => ActionsHelper.ClearAndSendKeys(CalibrateWorkspaceDistanceInputField, distance);
    public void SendKeysCreateWorkspaceNameField(string name) => ActionsHelper.ClearAndSendKeys(CreateWorkspaceNameField, name);
    public void WaitForInvisibilityOfCalibrateWorkspaceScaleModal() => WaitHelper.WaitUntilElementIsInvisible(_byCalibrateWorkspaceScaleDialog);
    public void WaitForVisibilityOfCalibrateWorkspaceScaleModal() => WaitHelper.WaitUntilElementIsVisible(_byCalibrateWorkspaceScaleDialog);
    public void WaitForInvisibilityOfCreateWorkspaceModal() => WaitHelper.WaitUntilElementIsInvisible(_byCreateWorkspaceModalDialog);
    public void WaitForVisibilityOfCreateWorkspaceModal() => WaitHelper.WaitUntilElementIsVisible(_byCreateWorkspaceModalDialog);
    public void WaitForVisibilityOfCreateWorkspaceSaveButton() => WaitHelper.WaitUntilElementIsVisible(_byCreateWorkspaceSaveButton);
  }
}
