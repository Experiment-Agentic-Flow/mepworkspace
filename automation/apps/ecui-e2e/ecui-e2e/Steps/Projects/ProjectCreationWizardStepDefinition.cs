using ecui_e2e.Helper.Common;
using ecui_e2e.Helper.CostLibraries;
using ecui_e2e.Helper.Projects;
using ecui_e2e.Helper.SystemLevelTables;
using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.CostLibraries;
using ecui_e2e.Pages.NavigationMenu;
using ecui_e2e.Pages.Projects;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using Newtonsoft.Json;
using OpenQA.Selenium;
using Shouldly;
using System;
using System.Security.Policy;
using System.Xml;
using System.Xml.Linq;
using TechTalk.SpecFlow;
using TechTalk.SpecFlow.Assist;
using Xunit;

namespace ecui_e2e.Steps.Projects
{
  [Binding]
  public class ProjectCreationWizardStepDefinition
  {
    private ProjectCreationWizardPage _projectCreationWizardPage;
    private WebDriverManager _webDriverManager;
    private ActionsHelper _actionsHelper;
    private NavigationMenuPage _navigationMenuPage;
    private ScenarioContext _scenarioContext;
    private Project _project;
    private Project _projectExpected;
    private BreadcrumbsPage _breadcrumbsPage;
    private MemoImageTab _memoImageTab;
    private ProjectsHelper _projectsHelper;
    private UnitsComboBoxPage _unitsComboBoxPage;
    private SpinnerContainerPage _spinnerContainerPage;
    public ProjectCreationWizardStepDefinition(ProjectCreationWizardPage projectCreationWizardPage, Project project, Project projectExpected, UnitsComboBoxPage unitsComboBoxPage, SpinnerContainerPage spinnerContainerPage,
          ProjectsHelper projectsHelper, MemoImageTab memoImageTab, WebDriverManager webDriverManager, ActionsHelper actionsHelper, NavigationMenuPage navigationMenuPage, ScenarioContext scenarioContext, BreadcrumbsPage breadcrumbsPage)
    {
      _projectCreationWizardPage = projectCreationWizardPage;
      _webDriverManager = webDriverManager;
      _actionsHelper = actionsHelper;
      _navigationMenuPage = navigationMenuPage;
      _scenarioContext = scenarioContext;
      _project = project;
      _projectExpected = projectExpected;
      _breadcrumbsPage = breadcrumbsPage;
      _memoImageTab = memoImageTab;
      _projectsHelper = projectsHelper;
      _unitsComboBoxPage = unitsComboBoxPage;
      _spinnerContainerPage = spinnerContainerPage;
    }

    [Given(@"project creation wizard is displayed")]
    public void GivenProjectCreationWizardIsDisplayed()
    {
      string currentUrl = _actionsHelper.GetUrl();
      if (currentUrl != ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/projects/create")
      {
        _webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/projects/create");
      }
    }

    [Given(@"entered the project name as ""([^""]*)"" for new project")]
    public void GivenEnteredTheProjectNameAsForNewProject(string name)
    {
      _project.Name = name;
      _projectCreationWizardPage.EnterProjectName(0, _project.Name);
      _scenarioContext["projectName"] = _projectCreationWizardPage.GetProjectName();
    }

    [Given(@"click the next button")]
    public void GivenClickTheNextButton()
    {
      _projectCreationWizardPage.ClickNextButton();
    }

    [Given(@"click create button")]
    public void GivenClickCreateButton()
    {
      _projectCreationWizardPage.ClickCreateButton();
      _spinnerContainerPage.WaitForSpinnerToBeVisible();
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
    }

    [Then(@"project is created")]
    public void ThenProjectIsCreated()
    {
      Assert.Equal(_scenarioContext["projectName"], _breadcrumbsPage.GetTextFrom1stBreadcrumb());
    }
    
    [Given(@"the admin gives the project a ""([^""]*)"" name")]
    public void GivenTheAdminGivesTheProjectAName(string unique)
    {
      _project.Name = unique;
      _projectCreationWizardPage.EnterProjectName(0, _project.Name);
    }

    [Given(@"an project image ""([^""]*)"" was uploaded")]
    public void GivenAnProjectImageWasUploaded(string filePath)
    {
      //Revisit later
      //_projectsHelper.AddProjectImage(filePath);
      //_project.ImageName = _memoImageTab.GetFileName();
      //_projectExpected.ImageName = _memoImageTab.GetFileName();
    }

    [Given(@"user enters a project code as ""([^""]*)""")]
    public void GivenUserEntersAProjectCodeAs(string code)
    {
      _project.Code = code;
      _projectCreationWizardPage.EnterProjectCode(0, _project.Code);
    }

    [Given(@"select project type from the dropdown")]
    public void GivenSelectProjectTypeFromTheDropdown()
    {
      _projectCreationWizardPage.ClickProjectTypeCombobox();
      _webDriverManager.WebDriver.SwitchTo().ActiveElement().SendKeys(Keys.ArrowDown + Keys.ArrowDown + Keys.Enter);
    }

    [Given(@"select project license from the dropdown")]
    public void GivenSelectProjectLicenseFromTheDropdown()
    {
      _projectCreationWizardPage.ClickProjectLicenseCombobox();
      _webDriverManager.WebDriver.SwitchTo().ActiveElement().SendKeys(Keys.ArrowDown + Keys.Enter);
    }

    [When(@"the admin clicks the next button")]
    public void WhenTheAdminClicksTheNextButton()
    {
      _projectCreationWizardPage.ClickNextButton();
    }

    [When(@"the admin enters location as ""([^""]*)""")]
    public void WhenTheAdminEntersLocationAs(string chennai)
    {
      _project.Location = chennai;
      _projectCreationWizardPage.EnterProjectLocation(0, _project.Location);
    }

    [When(@"entered the architect name as ""([^""]*)""")]
    public void WhenEnteredTheArchitectNameAs(string architect)
    {
      _project.Architect = architect;
      _projectCreationWizardPage.EnterProjectArchitect(0, _project.Architect);
    }

    [When(@"entered the client name as ""([^""]*)""")]
    public void WhenEnteredTheClientNameAs(string client)
    {
      _project.ClientName = client;
      _projectCreationWizardPage.EnterClientName(0, _project.ClientName);
    }

    [When(@"entered the client address as ""([^""]*)""")]
    public void WhenEnteredTheClientAddressAs(string address)
    {
      _project.ClientAddress = address;
      _projectCreationWizardPage.EnterClientAddress(0, _project.ClientAddress);
    }

    [When(@"entered the project size as (.*)")]
    public void WhenEnteredTheProjectSizeAs(int p0)
    {
      _project.ProjectSize = p0;
      _projectCreationWizardPage.EnterProjectSize(0, _project.ProjectSize);
    }

    [When(@"selected a unit ""([^""]*)""")]
    public void WhenSelectedAUnit(string unitName)
    {
      _project.Unit = unitName;
      _unitsComboBoxPage.SelectAUnit(0, unitName);
    }

    [When(@"the admin clicks the create button")]
    public void WhenTheAdminClicksTheCreateButton()
    {
      _projectCreationWizardPage.ClickCreateButton();
      _spinnerContainerPage.WaitForSpinnerToBeVisible();
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
    }

    [Then(@"project should be created with all the field values")]
    public void ThenProjectShouldBeCreatedWithAllTheFieldValues()
    {
      GetProjectHelper();
      Assert.Equal(_project, _projectExpected);
    }
    public void GetProjectHelper()
    {
      _projectCreationWizardPage.ClickProjectSettingsIcon();
      _spinnerContainerPage.WaitForSpinnerToBeVisible();
      _spinnerContainerPage.WaitForSpinnerToBeInvisible();
      _projectExpected.Name = _projectCreationWizardPage.name.GetAttribute("title");
      _projectExpected.Code = _projectCreationWizardPage.code.Text;
      _projectExpected.Owner = _projectCreationWizardPage.owner.Text;
      _projectExpected.ProjectType = _projectCreationWizardPage.type.Text;
      _projectExpected.Unit = _unitsComboBoxPage.GetUnitByIndex(0);
      _projectExpected.Location = _projectCreationWizardPage.GetProjectLocation();
      _projectExpected.Architect = _projectCreationWizardPage.GetProjectArchitect();
      _projectExpected.Duration = Convert.ToDouble(_projectCreationWizardPage.GetProjectDuration());
      _projectExpected.ClientName = _projectCreationWizardPage.GetProjectClientName();
      _projectExpected.ClientAddress = _projectCreationWizardPage.GetProjectClientAddress();
      _projectExpected.ProjectSize = Convert.ToDouble(_projectCreationWizardPage.GetProjectSize());
    }

  }
}
