using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace MEP.automation.project.Pages
{
  public class ProjectsPage : BasePageModel
  {
    public ProjectsPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region By Elements

    private By _byAccountId = By.Id("accountProjectId");
    private By _byAddress1 = By.Id("projectAddress1");
    private By _byAddress2 = By.Id("projectAddress2");
    private By _byButtonCancel = By.Id("btnCancelProject");
    private By _byButtonCreate = By.Id("btnCreateProject");
    private By _byButtonCreateProject = By.Id("createButton");
    private By _byButtonSave = By.Id("btnCreateProject");
    private By _byCity = By.Id("projectCity");
    private By _byCountry = By.CssSelector(".country-item");
    private By _byCountryDropDownArrow = By.Id("dropDownProjectCountry");
    private By _byCountryEntry = By.Id("inputProjectCountry");
    private By _byDeleteIcon = By.Id("deleteButton");
    private By _byDescription = By.Id("projectDescription");
    private By _byEditIcon = By.Id("editButton");
    private By _byEndDateClear = By.CssSelector("#endDate .dx-icon.dx-icon-clear");
    private By _byEndDateHeader = By.CssSelector("[data-test-header='endDate']");
    private By _byEndDateProjectGrid = By.CssSelector("[data-test-field='endDate']");
    private By _byEndDateTextInput = By.CssSelector("#endDate .dx-texteditor-input");
    private By _byERPJobCodeInput = By.Id("inputErpJobCode");
    private By _byEstimator = By.Id("estimator");
    private By _byInternalProjectId = By.Id("internalProjectId");
    private By _byInviteEmail = By.Id("emailDisplayValue");
    private By _byInviteEmailClear = By.CssSelector("[class='ticons ticons-clear']");
    private By _byInviteEmailInput = By.CssSelector("div.ng-input input");
    private By _byJobsWithoutProjectsLink = By.Id("jobsWithoutProjectsLink");
    private By _byModificationDateHeader = By.CssSelector("[data-test-header='modificationDate']");
    private By _byModifiedByHeader = By.CssSelector("[data-test-header='modifiedBy']");
    private By _byName = By.Id("projectName");
    private By _byNameHeader = By.CssSelector("[data-test-header='name']");
    private By _byNoItemsMessage = By.Id("noItemsMessage");
    private By _byPagePopUp = By.CssSelector(".dx-popup-inherit-height");
    private By _byPagePopUpTitle = By.CssSelector(".dx-popup-title");
    private By _byPostalCode = By.Id("projectPostalCode");
    private By _byProjectAddressTab = By.Id("mat-tab-label-0-1");
    private By _byProjectAddressTabForEdit = By.Id("mat-tab-label-1-1");
    private By _byProjectManager = By.Id("projectManager");
    private By _byProjectName = By.CssSelector("[data-test-field='name']");
    private By _byProjectOwnershipHeader = By.CssSelector("[data-test-header='projectOwnership']");
    private By _byProjectsLink = By.Id("menuProjects");
    private By _bySelectProjectButton = By.Id("selectToolbarButton");
    private By _byStartDateClear = By.CssSelector("#startDate .dx-icon.dx-icon-clear");
    private By _byStartDateHeader = By.CssSelector("[data-test-header='startDate']");
    private By _byStartDateProjectGrid = By.CssSelector("[data-test-field='startDate']");
    private By _byStartDateTextInput = By.CssSelector("#startDate .dx-texteditor-input");
    private By _byStateDropDownArrow = By.Id("dropDownProjectState");
    private By _byStateProvince = By.CssSelector(".state-item");
    private By _byStateProvinceEntry = By.Id("inputProjectState");

    #endregion By Elements

    #region methods

    public bool IsCreateProjectButtonDisplayed => ActionsHelper.IsElementDisplayed(_byButtonCreateProject);

    public void ClickCancelButton() => ActionsHelper.Click(_byButtonCancel);

    public void ClickCreateButton() => ActionsHelper.Click(_byButtonCreate);

    public void ClickCreateProjectButton() => ActionsHelper.Click(_byButtonCreateProject);

    public void ClickDeleteIcon() => ActionsHelper.Click(_byDeleteIcon);

    public void ClickEditIcon() => ActionsHelper.Click(_byEditIcon);

    public void ClickInviteEmailClear() => ActionsHelper.Click(_byInviteEmailClear);

    public void ClickJobsWithoutProjectsLink() => ActionsHelper.Click(_byJobsWithoutProjectsLink);

    public void ClickOnProjectName(string projectName) => ActionsHelper.Click(By.CssSelector("div[title='" + projectName + "']"));

    public void ClickOnSelectProjectButton() => ActionsHelper.Click(_bySelectProjectButton);

    public void ClickProjectAddressTab() => ActionsHelper.Click(_byProjectAddressTab);

    public void ClickProjectAddressTabForEdit() => ActionsHelper.Click(_byProjectAddressTabForEdit);

    public void ClickProjectNameInGrid(int index = 0) => ActionsHelper.Click(_byProjectName, index);

    public void ClickProjectsLink() => ActionsHelper.Click(_byProjectsLink);

    public void ClickSaveButton() => ActionsHelper.Click(_byButtonSave);

    public void DoubleClickOnProjectName(string projectName) => ActionsHelper.DoubleClick(By.CssSelector("div[title='" + projectName + "']"));

    public void EditInviteEmail(string email) => ActionsHelper.SendKeys(_byInviteEmailInput, email + Keys.Enter);

    public void EditProjectName(string projectName)
    {
      ActionsHelper.Clear(_byName);
      ActionsHelper.SendKeys(_byName, projectName);
    }

    public void EnterAccountId(string accountId, bool edit = false)
    {
      if (edit) ActionsHelper.Clear(_byAccountId);
      ActionsHelper.SendKeys(_byAccountId, accountId);
    }

    public void EnterAddress1(string address1, bool edit = false)
    {
      if (edit) ActionsHelper.Clear(_byAddress1);
      ActionsHelper.SendKeys(_byAddress1, address1);
    }

    public void EnterAddress2(string address2, bool edit = false)
    {
      if (edit) ActionsHelper.Clear(_byAddress2);
      ActionsHelper.SendKeys(_byAddress2, address2);
    }

    public void EnterCity(string city, bool edit = false)
    {
      if (edit) ActionsHelper.Clear(_byCity);
      ActionsHelper.SendKeys(_byCity, city);
    }

    public void EnterCountry(string country, bool edit = false)
    {
      ActionsHelper.Click(_byCountryDropDownArrow);
      ActionsHelper.ClickOnEqualText(_byCountry, country);
    }

    public void EnterDescription(string description, bool edit = false)
    {
      if (edit) ActionsHelper.Clear(_byDescription);
      ActionsHelper.SendKeys(_byDescription, description);
    }

    public void EnterEndDate(string endDate, bool edit = false)
    {
      if (edit) ActionsHelper.Click(_byEndDateClear);
      ActionsHelper.SendKeys(_byEndDateTextInput, endDate);
    }

    public void EnterERPJobCode(string ERPJobCode, bool edit = false)
    {
      if (edit) ActionsHelper.Clear(_byERPJobCodeInput);
      ActionsHelper.SendKeys(_byERPJobCodeInput, ERPJobCode);
    }

    public void EnterEstimator(string estimator, bool edit = false)
    {
      if (edit) ActionsHelper.Clear(_byEstimator);
      ActionsHelper.SendKeys(_byEstimator, estimator);
    }

    public void EnterInternalId(string internalProjectId, bool edit = false)
    {
      if (edit) ActionsHelper.Clear(_byInternalProjectId);
      ActionsHelper.SendKeys(_byInternalProjectId, internalProjectId);
    }

    public void EnterInviteEmail(string InviteEmail) => ActionsHelper.SendKeys(_byInviteEmailInput, InviteEmail);

    public void EnterManager(string projectManager, bool edit = false)
    {
      if (edit) ActionsHelper.Clear(_byProjectManager);
      ActionsHelper.SendKeys(_byProjectManager, projectManager);
    }

    public void EnterPostalCode(string postalCode, bool edit = false)
    {
      if (edit) ActionsHelper.Clear(_byPostalCode);
      ActionsHelper.SendKeys(_byPostalCode, postalCode);
    }

    public void EnterProjectName(string ProjectName) => ActionsHelper.SendKeys(_byName, ProjectName + Keys.Tab);

    public void EnterStartDate(string startDate, bool edit = false)
    {
      if (edit) ActionsHelper.Click(_byStartDateClear);
      ActionsHelper.SendKeys(_byStartDateTextInput, startDate);
    }

    public void EnterState(string state, bool edit = false)
    {
      ActionsHelper.Click(_byStateDropDownArrow);
      ActionsHelper.ClickOnEqualText(_byStateProvince, state);
    }

    public string GetCreateProjectPopUpTitle() => ActionsHelper.ReturnText(_byPagePopUpTitle);

    public void IsClickJobsWithoutProjectsVisible() => ActionsHelper.IsElementDisplayed(_byJobsWithoutProjectsLink);

    public bool IsCreateProjectPopUpDisplayed() => ActionsHelper.IsElementDisplayed(_byPagePopUp);

    public bool IsCreateProjectPopUpNotDisplayed() => ActionsHelper.IsElementInvisible(_byPagePopUp);

    public bool IsProjectDisplayedInGrid(string title) => ActionsHelper.IsElementDisplayed(By.CssSelector("[title='" + title + "']"));

    public string IsProjectNameDisplayedAsEstimateName() => ActionsHelper.ReturnText(_byProjectName);

    // todo - fix this or remove
    public void IsProjectsPageVisible()
    {
      WaitHelper.WaitUntilElementExists(_byButtonCreateProject);
      WaitHelper.WaitUntilUrlContains("projects");
    }

    public void OpenProject(string projectName) => ActionsHelper.DoubleClick(By.CssSelector("div[title='" + projectName + "']"));

    public string ReturnAccountId(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byAccountId, attributeValue);

    public string ReturnAddress1(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byAddress1, attributeValue);

    public string ReturnAddress2(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byAddress2, attributeValue);

    public string ReturnCity(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byCity, attributeValue);

    public int ReturnCountOfEmailAddress() => ActionsHelper.ReturnCount(_byInviteEmail);

    public string ReturnCountry(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byCountryEntry, attributeValue);

    public string ReturnDescription(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byDescription, attributeValue);

    public IWebElement ReturnElement(string projectName) => WebDriver.FindElement(By.CssSelector("div[title='" + projectName + "']"));

    public string ReturnEndDate(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byEndDateTextInput, attributeValue);

    public string ReturnEndDateHeader() => ActionsHelper.ReturnText(_byEndDateHeader);

    public string ReturnEndDateProjectGrid(int index = 0) => ActionsHelper.ReturnText(_byEndDateProjectGrid, index);

    public string ReturnERPJobCode(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byERPJobCodeInput, attributeValue);

    public string ReturnEstimator(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byEstimator, attributeValue);

    public string ReturnGridName(int index = 0) => ActionsHelper.ReturnText(_byProjectName, index);

    public string ReturnInternalProjectId(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byInternalProjectId, attributeValue);

    public string ReturnInviteEmail() => ActionsHelper.ReturnText(_byInviteEmail, index: 0);

    public string ReturnModificationDateHeader() => ActionsHelper.ReturnText(_byModificationDateHeader);

    public string ReturnModifiedByHeader() => ActionsHelper.ReturnText(_byModifiedByHeader);

    public string ReturnName(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byName, attributeValue);

    public string ReturnNameHeader() => ActionsHelper.ReturnText(_byNameHeader);

    public string ReturnNoItemsMessage() => ActionsHelper.ReturnText(_byNoItemsMessage);

    public int ReturnNumberOfProjects() => ActionsHelper.ReturnCount(_byProjectName, 5000);

    public string ReturnPostalCode(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byPostalCode, attributeValue);

    public string ReturnProjectManager(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byProjectManager, attributeValue);

    public string ReturnProjectOwnershipHeader() => ActionsHelper.ReturnText(_byProjectOwnershipHeader);

    public string ReturnStartDate(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byStartDateTextInput, attributeValue);

    public string ReturnStartDateHeader() => ActionsHelper.ReturnText(_byStartDateHeader);

    public string ReturnStartDateProjectGrid(int index = 0) => ActionsHelper.ReturnText(_byStartDateProjectGrid, index);

    public string ReturnStateProvince(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byStateProvinceEntry, attributeValue);

    public void WaitUntilCancelButtonIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byButtonCancel);

    public void WaitUntilCreateButtonVisible() => WaitHelper.WaitUntilElementIsVisible(_byButtonCreateProject);

    public void WaitUntilCreateProjectPopUpIsNotVisible() => WaitHelper.WaitUntilElementIsInvisible(_byPagePopUp);

    public void WaitUntilCreateProjectPopUpIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byPagePopUp);

    public void WaitUntilInternalProjectIdIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byInternalProjectId);

    public void WaitUntilInviteEmailIsInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byInviteEmail);

    public void WaitUntilInviteEmailIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byInviteEmail);

    public void WaitUntilNameExists() => WaitHelper.WaitUntilElementExists(_byName);

    public void WaitUntilPopUpCreateButtonVisible() => WaitHelper.WaitUntilElementIsVisible(_byButtonCreate);

    public void WaitUntilPopUpInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byPagePopUpTitle);

    public void WaitUntilProjectNameVisible() => WaitHelper.WaitUntilElementIsVisible(_byProjectName);

    public void WaitUntilSaveButtonVisible() => WaitHelper.WaitUntilElementIsVisible(_byButtonSave);

    public void WaitUntilTextToBePresentInElementValue(string projectName) => WaitHelper.WaitUntilTextToBePresentInElementValue(_byName, projectName);

    #endregion methods
  }
}
