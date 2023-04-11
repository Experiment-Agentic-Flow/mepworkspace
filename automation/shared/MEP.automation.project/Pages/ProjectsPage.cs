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
    private By _byAddress = By.Id("projectAddress");
    private By _byCancelButton = By.Id("btnCancelProject");
    private By _byCreateButton = By.Id("btnCreateProject");
    private By _byCreateProjectButton = By.Id("createButton");
    private By _byDataTestFieldName = By.CssSelector("div[data-test-field=name]");
    private By _byDateClear = By.CssSelector("[class='dx-icon dx-icon-clear']");
    private By _byDeleteIcon = By.Id("deleteButton");
    private By _byDescription = By.Id("projectDescription");
    private By _byEditIcon = By.Id("editButton");
    private By _byEndDateClear = By.CssSelector("#endDate .dx-icon.dx-icon-clear");
    private By _byEndDateTextInput = By.CssSelector("#endDate .dx-texteditor-input");
    private By _byERPJobCode = By.Id("erpJobCode");
    private By _byEstimator = By.Id("estimator");
    private By _byInternalProjectId = By.Id("internalProjectId");
    private By _byInviteEmail = By.Id("emailDisplayValue");
    private By _byInviteEmailClear = By.CssSelector("[class='ticons ticons-clear']");
    private By _byInviteEmailInput = By.CssSelector("div.ng-input input");
    private By _byName = By.Id("projectName");
    private By _byNoItemsMessage = By.Id("noItemsMessage");
    private By _byPagePopUp = By.CssSelector("div.dx-overlay-content.dx-popup-normal.dx-resizable.dx-popup-flex-height");
    private By _byPagePopUpTitle = By.CssSelector("div.dx-toolbar.dx-widget.dx-visibility-change-handler.dx-collection.dx-popup-title");
    private By _byPopUp = By.CssSelector("div.dx-toolbar.dx-widget.dx-visibility-change-handler.dx-collection.dx-popup-title");
    private By _byProjectName = By.CssSelector("[data-test-field='name']");
    private By _byProjectManager = By.Id("projectManager");
    private By _byProjectsLink = By.Id("menuProjects");
    private By _bySelectProjectButton = By.Id("selectToolbarButton");   
    private By _bySaveButton = By.Id("btnCreateProject");
    private By _byTextInput = By.CssSelector("[class='dx-texteditor-input']");

    #endregion

    #region methods

    // *********************************                   Methods                       *****************************************************

    public void ClickCancelButton() => ActionsHelper.Click(_byCancelButton);

    public void ClickCreateButton() => ActionsHelper.Click(_byCreateButton);

    public void ClickCreateProjectButton() => ActionsHelper.Click(_byCreateProjectButton);

    public void ClickDeleteIcon() => ActionsHelper.Click(_byDeleteIcon);

    public void ClickEditIcon() => ActionsHelper.Click(_byEditIcon);

    public void ClickFirstProjectNameDisplayed() => ActionsHelper.Click(_byDataTestFieldName, index: 0);

    public void ClickInviteEmailClear() => ActionsHelper.Click(_byInviteEmailClear);

    public void ClickOnProjectName(string projectName) => ActionsHelper.Click(By.CssSelector("div[title='" + projectName + "']"));

    public void ClickProjectsLink() => ActionsHelper.Click(_byProjectsLink);

    public void ClickOnSelectProjectButton() => ActionsHelper.Click(_bySelectProjectButton);

    public void ClickSaveButton() => ActionsHelper.Click(_bySaveButton);

    public void DoubleClickFirstProject() => ActionsHelper.DoubleClick(_byProjectName, index: 0);

    public void DoubleClickOnProjectName(string projectName) => ActionsHelper.DoubleClick(By.CssSelector("div[title='" + projectName + "']"));

    public void EditAccountId(string accountId)
    {
      ActionsHelper.Clear(_byAccountId);
      ActionsHelper.SendKeys(_byAccountId, accountId);
    }

    public void EditAddress(string address)
    {
      ActionsHelper.Clear(_byAddress);
      ActionsHelper.SendKeys(_byAddress, address);
    }

    public void EditDescription(string description)
    {
      ActionsHelper.Clear(_byDescription);
      ActionsHelper.SendKeys(_byDescription, description);
    }

    public void EditEndDate(string endDate)
    {
      ActionsHelper.Click(_byEndDateClear);
      ActionsHelper.SendKeys(_byEndDateTextInput, endDate);
    }

    public void EditEstimator(string estimator)
    {
      ActionsHelper.Clear(_byEstimator);
      ActionsHelper.SendKeys(_byEstimator, estimator);
    }

    public void EditInternalProjectId(string internalProjectId)
    {
      ActionsHelper.Clear(_byInternalProjectId);
      ActionsHelper.SendKeys(_byInternalProjectId, internalProjectId);
    }

    public void EditInviteEmail(string email)
    {
      ActionsHelper.SendKeys(_byInviteEmailInput, email);
      ActionsHelper.SendKeys(_byInviteEmailInput, Keys.Enter);
    }

    public void EditProjectManager(string projectManager)
    {
      ActionsHelper.Clear(_byProjectManager);
      ActionsHelper.SendKeys(_byProjectManager, projectManager);
    }

    public void EditProjectName(string projectName)
    {
      ActionsHelper.Clear(_byName);
      ActionsHelper.SendKeys(_byName, projectName);
    }

    public void EditStartDate(string startDate)
    {
      ActionsHelper.Click(_byDateClear);
      ActionsHelper.SendKeys(_byTextInput, startDate);
    }

    public void EnterAccountId(string AccountId) => ActionsHelper.SendKeys(_byAccountId, AccountId);

    public void EnterAddress(string Address) => ActionsHelper.SendKeys(_byAddress, Address);

    public void EnterEndDate(string EndDate) => ActionsHelper.SendKeys(_byEndDateTextInput, EndDate);

    public void EnterERPJobCode(string ERPJobCode) => ActionsHelper.SendKeys(_byERPJobCode, ERPJobCode);

    public void EnterEstimator(string Estimator) => ActionsHelper.SendKeys(_byEstimator, Estimator);

    public void EnterInternalId(string InternalId) => ActionsHelper.SendKeys(_byInternalProjectId, InternalId);

    public void EnterInviteEmail(string InviteEmail) => ActionsHelper.SendKeys(_byInviteEmailInput, InviteEmail);

    public void EnterManager(string Manager) => ActionsHelper.SendKeys(_byProjectManager, Manager);

    public void EnterProjectDescription(string ProjectDescription) => ActionsHelper.SendKeys(_byDescription, ProjectDescription);

    public void EnterProjectName(string ProjectName) => ActionsHelper.SendKeys(_byName, ProjectName + Keys.Tab);

    public void EnterStartDate(string StartDate) => ActionsHelper.SendKeys(_byTextInput, StartDate);

    public string GetCreateProjectPopUpTitle() => ActionsHelper.ReturnText(_byPagePopUpTitle);

    public bool IsCreateProjectButtonDisplayed => ActionsHelper.IsElementDisplayed(_byCreateProjectButton);

    public bool IsCreateProjectPopUpDisplayed() => ActionsHelper.IsElementDisplayed(_byPagePopUp);

    public bool IsCreateProjectPopUpNotDisplayed() => ActionsHelper.IsElementInvisible(_byPagePopUp);

    public bool IsProjectDisplayedInGrid(string title)
    {            
      bool isDisplayed;
      try
      {
        isDisplayed = ActionsHelper.IsElementDisplayed(By.CssSelector("[title=\"" + title + "\"]"));
      }
      catch
      {
        isDisplayed = false;
      }
      return isDisplayed;
    }

    // todo - fix this or remove
    public void IsProjectsPageVisible()
    {
      WaitHelper.WaitUntilElementExists(_byCreateProjectButton);
      WaitHelper.WaitUntilUrlContains("projects");
    }

    public void OpenProject(string projectName) => ActionsHelper.DoubleClick(By.CssSelector("div[title='" + projectName + "']"));

    public string ReturnAccountId(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byAccountId, attributeValue);

    public string ReturnAddress(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byAddress, attributeValue);

    public int ReturnCountOfEmailAddress() => ActionsHelper.ReturnCount(_byInviteEmail);

    public string ReturnDescription(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byDescription, attributeValue);

    public IWebElement returnElement(string projectName) => WebDriver.FindElement(By.CssSelector("div[title='" + projectName + "']"));

    public string ReturnEndDate(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byEndDateTextInput, attributeValue);

    public string ReturnEstimator(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byEstimator, attributeValue);

    public string ReturnInternalProjectId(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byInternalProjectId, attributeValue);

    public string ReturnInviteEmail() => ActionsHelper.ReturnText(_byInviteEmail, index: 0);

    public string ReturnName(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byName, attributeValue);

    public string ReturnNoItemsMessage() => ActionsHelper.ReturnText(_byNoItemsMessage);
        
    public int ReturnNumberOfProjects() => ActionsHelper.ReturnCount(_byDataTestFieldName, 5000);

    public string ReturnProjectManager(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byProjectManager, attributeValue);

    public string ReturnStartDate(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byTextInput, attributeValue);

    public void WaitUntilCancelButtonIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byCancelButton);

    public void WaitUntilInternalProjectIdIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byInternalProjectId);

    public void WaitUntilInviteEmailIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byInviteEmail);

    public void WaitUntilNameExists() => WaitHelper.WaitUntilElementExists(_byName);
    
    public void WaitUntilPopUpCreateButtonVisible() => WaitHelper.WaitUntilElementIsVisible(_byCreateButton);

    public void WaitUntilCreateButtonVisible() => WaitHelper.WaitUntilElementIsVisible(_byCreateProjectButton);

    public void WaitUntilPopUpInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byPopUp);

    public void WaitUntilCreateProjectPopUpIsNotVisible() => WaitHelper.WaitUntilElementIsInvisible(_byPagePopUp);

    public void WaitUntilCreateProjectPopUpIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byPagePopUp);

    public void WaitUntilProjectNameVisible() => WaitHelper.WaitUntilElementIsVisible(_byProjectName);

    public void WaitUntilSaveButtonVisible() => WaitHelper.WaitUntilElementIsVisible(_bySaveButton);

    public void WaitUntilTextToBePresentInElementValue(string projectName) => WaitHelper.WaitUntilTextToBePresentInElementValue(_byName, projectName);
   
    #endregion
  }
}
