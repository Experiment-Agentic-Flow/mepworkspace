using MEP.automation.core;
using OpenQA.Selenium;

namespace ecui_e2e.Pages.Projects
{
  public class ProjectCreationWizardPage : BasePageModel
  {
    public ProjectCreationWizardPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region // By Locators

    private By _byNextButton = By.Id("nextButton");
    private By _byProjectArchitect = By.CssSelector("input[id='architectInput']");
    private By _byProjectClientAddress = By.CssSelector("input[id='clientAddressInput']");
    private By _byProjectClientName = By.CssSelector("input[id='clientNameInput']");
    private By _byProjectCode = By.CssSelector("input[id='code']");
    private By _byProjectDuration = By.CssSelector("input[id='duration']");
    private By _byProjectLicense = By.CssSelector("button[id='licenseButton']");
    private By _byProjectLocation = By.CssSelector("input[id='location']");
    private By _byProjectName = By.CssSelector("input[id='project-name']");
    private By _byProjectOwner = By.CssSelector("div[class='person-name']");
    private By _byProjectSize = By.CssSelector("input[id='project-size']");
    private By _byProjectStartDate = By.CssSelector("input[id='startDate_input']");
    private By _byProjectType = By.CssSelector("button[id='typeButton']");

    //Settings Panel
    private By _bysettingsIcon = By.CssSelector("div[id='wbs-settingsButton']");
    private By _byOwnerSettingsPanel = By.Id("attribute-Owner-value");
    private By _byNameSettingsPanel = By.CssSelector("input[id='projectName']");
    private By _byCodeSettingsPanel = By.Id("attribute-Project Code-value");
    private By _byTypeSettingsPanel = By.Id("attribute-Project Type-value");

    #endregion // By Locators

    #region // Methods

    public string GetProjectOwnerNameSettingsPanel() => ActionsHelper.ReturnText(_byOwnerSettingsPanel);

    public string GetProjectNameSettingsPanel() => ActionsHelper.ReturnAttributeValue(_byNameSettingsPanel, "title");

    public string GetProjectCodeSettingsPanel() => ActionsHelper.ReturnText(_byCodeSettingsPanel);

    public string GetProjectTypeSettingsPanel() => ActionsHelper.ReturnText(_byTypeSettingsPanel);

    public void ClickCreateButton() => ActionsHelper.Click(_byNextButton);

    public void ClickNextButton() => ActionsHelper.Click(_byNextButton);

    public void ClickProjectLicenseCombobox() => ActionsHelper.Click(_byProjectLicense);

    public void ClickProjectSettingsIcon()
    {
      WaitHelper.WaitUntilElementIsVisible(_bysettingsIcon);
      ActionsHelper.Click(_bysettingsIcon);
    }

    public void ClickProjectTypeCombobox() => ActionsHelper.Click(_byProjectType);

    public void EnterClientAddress(int index, string clientAddress) => ActionsHelper.SendKeys(_byProjectClientAddress, clientAddress, index);

    public void EnterClientName(int index, string clientName) => ActionsHelper.SendKeys(_byProjectClientName, clientName, index);

    public void EnterProjectArchitect(int index, string architect) => ActionsHelper.SendKeys(_byProjectArchitect, architect, index);

    public void EnterProjectCode(int index, string code) => ActionsHelper.SendKeys(_byProjectCode, code, index);

    public void EnterProjectLocation(int index, string location) => ActionsHelper.SendKeys(_byProjectLocation, location, index);

    public void EnterProjectName(int index, string name) => ActionsHelper.SendKeys(_byProjectName, name, index);

    public void EnterProjectSize(int index, double size) => ActionsHelper.SendKeys(_byProjectSize, size.ToString(), index);

    public string GetProjectArchitect() => ActionsHelper.ReturnAttributeValue(_byProjectArchitect, "title");

    public string GetProjectClientAddress() => ActionsHelper.ReturnAttributeValue(_byProjectClientAddress, "title");

    public string GetProjectClientName() => ActionsHelper.ReturnAttributeValue(_byProjectClientName, "title");

    public string GetProjectDuration() => ActionsHelper.ReturnAttributeValue(_byProjectDuration, "title");

    public string GetProjectLocation() => ActionsHelper.ReturnAttributeValue(_byProjectLocation, "title");

    public string GetProjectName() => ActionsHelper.ReturnAttributeValue(_byProjectName, "title");

    public string GetProjectSize() => ActionsHelper.ReturnAttributeValue(_byProjectSize, "title");

    #endregion // Methods
  }
}
