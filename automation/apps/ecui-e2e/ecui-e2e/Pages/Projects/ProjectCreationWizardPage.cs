using ecui_e2e.Helper.Common;
using MEP.automation.core;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Pages.Projects
{
  public class ProjectCreationWizardPage : BasePageModel
  {
    public ProjectCreationWizardPage(WebDriverManager webDriverManager) : base(webDriverManager) { }

    private By _byProjectName = By.CssSelector("input[id='project-name']");
    private By _byProjectCode = By.CssSelector("input[id='code']");
    private By _byWizardTitle = By.Id("wizard-title");
    private By _byProjectLocation = By.CssSelector("input[id='location']");
    private By _byProjectArchitect = By.CssSelector("input[id='architectInput']");
    private By _byProjectDuration = By.CssSelector("input[id='duration']");
    private By _byProjectStartDate = By.CssSelector("input[id='startDate_input']");
    private By _byProjectClientName = By.CssSelector("input[id='clientNameInput']");
    private By _byProjectClientAddress = By.CssSelector("input[id='clientAddressInput']");
    private By _byProjectSize = By.CssSelector("input[id='project-size']");
    private By _bySelectedProjectType = By.CssSelector("div[id='typeSel']span");
    private By _bySelectedProjectLicense = By.CssSelector("div[id='licenseSel']span");
    private By _byProjectOwner = By.CssSelector("div[class='person-name']");


    private IWebElement _wizardTitle => WebDriver.FindElement(_byWizardTitle);
    private IWebElement _projectName => WebDriver.FindElement(_byProjectName);
    private IWebElement _projectCode => WebDriver.FindElement(_byProjectCode);
    private IWebElement _projectOwner => WebDriver.FindElement(_byProjectOwner);
    private IWebElement _projectType => WebDriver.FindElement(By.CssSelector("button[id='typeButton']"));
    private IWebElement _projectLicense => WebDriver.FindElement(By.CssSelector("button[id='licenseButton']"));
    private IWebElement _projectLocation => WebDriver.FindElement(_byProjectLocation);
    private IWebElement _projectArchitect => WebDriver.FindElement(_byProjectArchitect);
    private IWebElement _projectDuration => WebDriver.FindElement(_byProjectDuration);
    private IWebElement _projectStartDate => WebDriver.FindElement(_byProjectStartDate);
    private IWebElement _projectClientName => WebDriver.FindElement(_byProjectClientName);
    private IWebElement _projectClientAddress => WebDriver.FindElement(_byProjectClientAddress);
    private IWebElement _projectSize => WebDriver.FindElement(By.CssSelector("input[id='project-size']"));
    private IWebElement _nextButton => WebDriver.FindElement(By.Id("nextButton"));

    public void ClickProjectTypeCombobox() => ActionsHelper.Click(_projectType);
    public void ClickProjectLicenseCombobox() => ActionsHelper.Click(_projectLicense);
    public void ClickNextButton() => ActionsHelper.Click(_nextButton);
    public void ClickCreateButton() => ActionsHelper.Click(_nextButton);

    public void EnterProjectName(int index, string name) => ActionsHelper.SendKeys(_byProjectName, name, index);

    public void EnterProjectCode(int index, string code) => ActionsHelper.SendKeys(_byProjectCode, code, index);
    public void EnterProjectLocation(int index, string location) => ActionsHelper.SendKeys(_byProjectLocation, location, index);

    public void EnterProjectArchitect(int index, string architect) => ActionsHelper.SendKeys(_byProjectArchitect, architect, index);

    public void EnterClientName(int index, string clientName) => ActionsHelper.SendKeys(_byProjectClientName, clientName, index);

    public void EnterClientAddress(int index, string clientAddress) => ActionsHelper.SendKeys(_byProjectClientAddress, clientAddress, index);

    public void EnterProjectSize(int index, double size) => ActionsHelper.SendKeys(_byProjectSize, size.ToString(), index);

    public string GetProjectName() => _projectName.GetAttribute("title");
    public string GetProjectLocation() => ActionsHelper.ReturnAttributeValue(_projectLocation, _byProjectLocation, "title");
    public string GetProjectArchitect() => ActionsHelper.ReturnAttributeValue(_projectArchitect, _byProjectArchitect, "title");
    public string GetProjectDuration() => ActionsHelper.ReturnAttributeValue(_projectDuration, _byProjectDuration, "title");
    public string GetProjectClientName() => ActionsHelper.ReturnAttributeValue(_projectClientName, _byProjectClientName, "title");
    public string GetProjectClientAddress() => ActionsHelper.ReturnAttributeValue(_projectClientAddress, _byProjectClientAddress, "title");
    public string GetProjectSize() => ActionsHelper.ReturnAttributeValue(_projectSize, _byProjectSize, "title");

    //Settings Panel
    private By _bysettingsIcon = By.CssSelector("div[id='wbs-settingsButton']");
    private IWebElement _settingsIcon => WebDriver.FindElement(_bysettingsIcon);
    public void ClickProjectSettingsIcon()
    {
      WaitHelper.WaitUntilElementIsVisible(_bysettingsIcon);
      ActionsHelper.Click(_settingsIcon);
    }
    public IWebElement owner => WebDriver.FindElement(By.Id("attribute-Owner-value"));
    public IWebElement name => WebDriver.FindElement(By.CssSelector("input[id='projectName']"));
    public IWebElement code => WebDriver.FindElement(By.Id("attribute-Project Code-value"));
    public IWebElement type => WebDriver.FindElement(By.Id("attribute-Project Type-value"));

  }
}
