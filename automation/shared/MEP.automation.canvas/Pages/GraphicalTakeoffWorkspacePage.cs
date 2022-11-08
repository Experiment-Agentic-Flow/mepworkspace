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
    private By _byCreateWorkspaceModalDialog = By.Id("createWorkspaceForm");
    private By _byCreateWorkspaceNameInputField = By.Id("createWorkspaceNameInput");
    private By _byCreateWorkspaceSaveButton = By.Id("createWorkspaceSaveButton");
    private By _byCreateWorkspaceScaleDropdown = By.Id("createWorkspaceScaleInput");
    private By _byCreateWorkspaceCombobox = By.CssSelector("[class=\"dx-item-content dx-list-item-content\"]");
    private By _byCalibrateWorkspaceDistanceInputField = By.CssSelector("#paneInput");
    private By _bySetCalibratedScaleButton = By.Id("pane-button-primary");
    private By _byCalibrateWorkspaceScaleDialog = By.Id("calibrationContainer");

    // IReadOnlyCollection<IWebElement> elements
    private IReadOnlyCollection<IWebElement> WorkspaceScalesCombobox => WebDriver.FindElements(_byCreateWorkspaceCombobox);

    // IWebElement elements
    private IWebElement CreateWorkspaceNameField => WebDriver.FindElement(_byCreateWorkspaceNameInputField);
    private IWebElement CreateWorkspaceSaveButton => WebDriver.FindElement(_byCreateWorkspaceSaveButton);
    private IWebElement CreateWorkspaceScaleDropdown => WebDriver.FindElement(_byCreateWorkspaceScaleDropdown);
    private IWebElement CalibrateWorkspaceDistanceInputField => WebDriver.FindElement(_byCalibrateWorkspaceDistanceInputField);
    private IWebElement CalibrateWorkspaceScaleDialog => WebDriver.FindElement(_byCalibrateWorkspaceScaleDialog);
    private IWebElement SetCalibratedScaleButton => WebDriver.FindElement(_bySetCalibratedScaleButton);

    // Methods
    public void ClickCalibratedScaleInDropdown(string calibratedScale) => ActionsHelper.ClickOnMatchingText(WorkspaceScalesCombobox.Last(), calibratedScale, WorkspaceScalesCombobox);
    public void ClickCreateWorkspaceSaveButton() => ActionsHelper.Click(CreateWorkspaceSaveButton);
    public void ClickCreateWorkspaceScaleDropdown() => ActionsHelper.Click(CreateWorkspaceScaleDropdown);
    public void ClickSpecificScaleInWorkspaceDropdown(string workspaceScale) => ActionsHelper.ClickSpecificRecord(WorkspaceScalesCombobox, workspaceScale);
    public void SendKeysCreateWorkspaceNameField(string name) => ActionsHelper.ClearAndSendKeys(CreateWorkspaceNameField, name);
    public void WaitForInvisibilityOfCreateWorkspaceModal() => WaitHelper.WaitUntilElementIsInvisible(_byCreateWorkspaceModalDialog);
    public void WaitForVisibilityOfCreateWorkspaceModal() => WaitHelper.WaitUntilElementIsVisible(_byCreateWorkspaceModalDialog);
    public void SendKeysCalibrateWorkspaceDistanceInputField(string distance) => ActionsHelper.ClearAndSendKeys(CalibrateWorkspaceDistanceInputField, distance);
    public void ClickSetCalibratedScaleButton() => ActionsHelper.Click(SetCalibratedScaleButton);
    public void WaitForInvisibilityOfCalibrateWorkspaceScaleModal() => WaitHelper.WaitUntilElementIsInvisible(_byCalibrateWorkspaceScaleDialog);
    public void WaitForVisibilityOfCalibrateWorkspaceScaleModal() => WaitHelper.WaitUntilElementIsVisible(_byCalibrateWorkspaceScaleDialog);

  }
}
