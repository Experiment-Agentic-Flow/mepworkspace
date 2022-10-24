using MEP.automation.core;
using OpenQA.Selenium;

namespace MEP.automation.project.Pages
{
  public class EditProjectPopUpPage : BasePageModel
  {

    public EditProjectPopUpPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    // *********************************                   By Elements                   *****************************************************
<<<<<<< HEAD
    private By _byAccountId = By.Id("accountProjectId");
    private By _byAddress = By.Id("projectAddress");
    private By _byDescription = By.Id("projectDescription");
    private By _byEstimator = By.Id("estimator");
=======
    private By _byCancelButton = By.Id("btnCancelProject");
    private By _byDescription = By.Id("projectDescription");   
    private By _byEndDate = By.Id("endDate");
>>>>>>> develop
    private By _byInternalProjectId = By.Id("internalProjectId");
    private By _byInviteEmail = By.Id("emailDisplayValue");
    private By _byName = By.Id("projectName");
    private By _byPopUp = By.CssSelector("div.dx-toolbar.dx-widget.dx-visibility-change-handler.dx-collection.dx-popup-title");
    private By _byProjectManager = By.Id("projectManager");
    private By _bySaveButton = By.Id("btnCreateProject");
    private By _byTextInput = By.CssSelector("[class=\"dx-texteditor-input\"]");


    // *********************************                   IWebElements                  *****************************************************
    private IWebElement _accountId => WebDriver.FindElement(_byAccountId);
    private IWebElement _address => WebDriver.FindElement(_byAddress);
    private IWebElement _cancelButton => WebDriver.FindElement(By.Id("btnCancelProject"));
    private IWebElement _description => WebDriver.FindElement(_byDescription);
<<<<<<< HEAD
    private IWebElement _endDate => WebDriver.FindElement(By.Id("endDate")).FindElement(_byTextInput);
    private IWebElement _estimator => WebDriver.FindElement(_byEstimator);
=======
    private IWebElement _endDate => WebDriver.FindElement(_byEndDate).FindElement(_byTextInput);
>>>>>>> develop
    private IWebElement _internalProjectId => WebDriver.FindElement(_byInternalProjectId);
    private IWebElement _inviteEmail => WebDriver.FindElement(_byInviteEmail);
    private IWebElement _inviteEmailInput => WebDriver.FindElement(By.CssSelector("div.ng-input input"));
    private IWebElement _name => WebDriver.FindElement(_byName);
    private IWebElement _projectManager => WebDriver.FindElement(_byProjectManager);
    private IWebElement _saveButton => WebDriver.FindElement(_bySaveButton);
    private IWebElement _startDate => WebDriver.FindElement(By.Id("startDate")).FindElement(_byTextInput);


    // *********************************                   Methods                       *****************************************************
    public void ClickName() => ActionsHelper.Click(_name);

    public void ClickCancelButton() => ActionsHelper.Click(_cancelButton);

    public void ClickInviteEmailClear() => ActionsHelper.Click(By.CssSelector("[class=\"ticons ticons-clear\"]"));

    public void ClickSaveButton() => ActionsHelper.Click(_saveButton);

    public void EditAccountId(string accountId) => ActionsHelper.ClearAndSendKeys(_accountId, accountId);

    public void EditAddress(string address) => ActionsHelper.ClearAndSendKeys(_address, address);

    public void EditDescription(string description) => ActionsHelper.ClearAndSendKeys(_description, description);

    public void EditEndDate(string endDate) => ActionsHelper.ClearAndSendKeys(_endDate, endDate);

    public void EditEstimator(string estimator) => ActionsHelper.ClearAndSendKeys(_estimator, estimator);

    public void EditInternalProjectId(string internalProjectId) => ActionsHelper.ClearAndSendKeys(_internalProjectId, internalProjectId);

    public void EditInviteEmail(string email) => ActionsHelper.SendKeys(_inviteEmailInput, email);

    public void EditProjectManager(string projectManager) => ActionsHelper.ClearAndSendKeys(_projectManager, projectManager);

    public void EditProjectName(string projectName) => ActionsHelper.ClearAndSendKeys(_name, projectName);

    public void EditStartDate(string startDate) => ActionsHelper.ClearAndSendKeys(_startDate, startDate);

    public string ReturnAccountId(string attributeValue) => ActionsHelper.ReturnAttributeValue(_accountId, _byAccountId, attributeValue);

    public string ReturnAddress(string attributeValue) => ActionsHelper.ReturnAttributeValue(_address, _byAddress, attributeValue);

    public string ReturnDescription(string attributeValue) => ActionsHelper.ReturnAttributeValue(_description, _byDescription, attributeValue);

    public string ReturnEndDate(string attributeValue) => ActionsHelper.ReturnAttributeValue(_endDate, _byTextInput, attributeValue);

    public string ReturnEstimator(string attributeValue) => ActionsHelper.ReturnAttributeValue(_estimator, _byEstimator, attributeValue);

    public string ReturnInternalProjectId(string attributeValue) => ActionsHelper.ReturnAttributeValue(_internalProjectId, _byInternalProjectId, attributeValue);

    public string ReturnInviteEmail() => ActionsHelper.ReturnText(_inviteEmail, _byInviteEmail);

    public string ReturnName(string attributeValue) => ActionsHelper.ReturnAttributeValue(_name, _byName, attributeValue);

    public string ReturnProjectManager(string attributeValue) => ActionsHelper.ReturnAttributeValue(_projectManager, _byProjectManager, attributeValue);

    public string ReturnStartDate(string attributeValue) => ActionsHelper.ReturnAttributeValue(_startDate, _byTextInput, attributeValue);

    public void WaitUntilInternalProjectIdIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byInternalProjectId);

    public void WaitUntilInviteEmailIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byInviteEmail);

    public void WaitUntilNameExists() => WaitHelper.WaitUntilElementExists(_byName);

    public void WaitUntilNameVisible() => WaitHelper.WaitUntilElementIsVisible(_byName);

    public void WaitUntilPopUpInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byPopUp);
    
    public void WaitUntilSaveButtonVisible() => WaitHelper.WaitUntilElementIsVisible(_bySaveButton);

<<<<<<< HEAD
    public void WaitUntilTextToBePresentInElementValue(string projectName) => WaitHelper.WaitUntilTextToBePresentInElementValue(_byName, projectName);
=======
    public string ReturnDescription() => ActionsHelper.ReturnAttributeValue(_description, _byDescription, "value");

    public string ReturnEndDate() => ActionsHelper.ReturnAttributeValue(_endDate, _byTextInput, "value");

    public string ReturnInternalProjectId() => ActionsHelper.ReturnAttributeValue(_internalProjectId, _byInternalProjectId, "value");

    public string ReturnInviteEmail() => ActionsHelper.ReturnText(_inviteEmail, _byInviteEmail);    

    public string ReturnName() => ActionsHelper.ReturnAttributeValue(_name, _byName, "value");

    public string ReturnStartDate() => ActionsHelper.ReturnAttributeValue(_startDate, _byTextInput, "value");

    public void WaitUntilInternalProjectIdIsVisible() => ActionsHelper.IsElementVisible(_byInternalProjectId);

    public void WaitUntilInviteEmailIsVisible() => ActionsHelper.IsElementVisible(_byInviteEmail);

    public void WaitUntilPopUpInvisible() => ActionsHelper.IsElementInvisible(_byPagePopUp);

    public void WaitUntilSaveButtonVisible() => ActionsHelper.IsElementVisible(_bySaveButton);
>>>>>>> develop
  }
}
