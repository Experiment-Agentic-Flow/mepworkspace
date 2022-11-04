using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;

namespace MEP.automation.project.Pages
{
  public class EditProjectPopUpPage : BasePageModel
  {

    public EditProjectPopUpPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    // *********************************                   By Elements                   *****************************************************
    private By _byAccountId = By.Id("accountProjectId");
    private By _byAddress = By.Id("projectAddress");
    private By _byDelay = By.CssSelector("[class=\"delay\"]");
    private By _byDescription = By.Id("projectDescription");
    private By _byEstimator = By.Id("estimator");
    private By _byCancelButton = By.Id("btnCancelProject");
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
    private IWebElement _inviteEmailClear => WebDriver.FindElement(By.CssSelector("[class=\"ticons ticons-clear\"]"));
    //private IWebElement _inviteEmailClear => WebDriver.FindElement(By.CssSelector("[title=\"Clear all\"]"));
    private IWebElement _description => WebDriver.FindElement(_byDescription);
    private IWebElement _endDate => WebDriver.FindElement(By.Id("endDate")).FindElement(_byTextInput);
    private IWebElement _estimator => WebDriver.FindElement(_byEstimator);
    private IWebElement _internalProjectId => WebDriver.FindElement(_byInternalProjectId);
    private IWebElement _inviteEmailInput => WebDriver.FindElement(By.CssSelector("div.ng-input input"));
    private IWebElement _name => WebDriver.FindElement(_byName);
    private IWebElement _projectManager => WebDriver.FindElement(_byProjectManager);
    private IWebElement _saveButton => WebDriver.FindElement(_bySaveButton);
    private IWebElement _startDate => WebDriver.FindElement(By.Id("startDate")).FindElement(_byTextInput);
    
    // *********************************         IReadOnlyCollection<IWebElement         *****************************************************
    private IReadOnlyCollection<IWebElement> _inviteEmail => WebDriver.FindElements(_byInviteEmail);

    // *********************************                   Methods                       *****************************************************
    public void ClickCancelButton() => ActionsHelper.Click(_cancelButton);
        
    public void ClickInviteEmailClear() => ActionsHelper.Click(_inviteEmailClear);

    public void ClickName() => ActionsHelper.Click(_name);

    public void ClickSaveButton() => ActionsHelper.Click(_saveButton);

    public void EditAccountId(string accountId) => ActionsHelper.ClearAndSendKeys(_accountId, accountId);

    public void EditAddress(string address) => ActionsHelper.ClearAndSendKeys(_address, address);

    public void EditDescription(string description) => ActionsHelper.ClearAndSendKeys(_description, description);

    public void EditEndDate(string endDate) => ActionsHelper.ClearAndSendKeys(_endDate, endDate);

    public void EditEstimator(string estimator) => ActionsHelper.ClearAndSendKeys(_estimator, estimator);

    public void EditInternalProjectId(string internalProjectId) => ActionsHelper.ClearAndSendKeys(_internalProjectId, internalProjectId);

    public void EditInviteEmail(string email)
    {
      ActionsHelper.SendKeys(_inviteEmailInput, email);
      ActionsHelper.SendKeys(_inviteEmailInput, Keys.Enter);
    }

    public void EditProjectManager(string projectManager) => ActionsHelper.ClearAndSendKeys(_projectManager, projectManager);

    public void EditProjectName(string projectName) => ActionsHelper.ClearAndSendKeys(_name, projectName);

    public void EditStartDate(string startDate) => ActionsHelper.ClearAndSendKeys(_startDate, startDate);

    public string ReturnAccountId(string attributeValue) => ActionsHelper.ReturnAttributeValue(_accountId, _byAccountId, attributeValue);

    public string ReturnAddress(string attributeValue) => ActionsHelper.ReturnAttributeValue(_address, _byAddress, attributeValue);

    public int ReturnCountOfEmailAddress() => ActionsHelper.ReturnCount(_inviteEmail, _byInviteEmail);

    public string ReturnDescription(string attributeValue) => ActionsHelper.ReturnAttributeValue(_description, _byDescription, attributeValue);

    public string ReturnEndDate(string attributeValue) => ActionsHelper.ReturnAttributeValue(_endDate, _byTextInput, attributeValue);

    public string ReturnEstimator(string attributeValue) => ActionsHelper.ReturnAttributeValue(_estimator, _byEstimator, attributeValue);

    public string ReturnInternalProjectId(string attributeValue) => ActionsHelper.ReturnAttributeValue(_internalProjectId, _byInternalProjectId, attributeValue);

    public string ReturnInviteEmail() => ActionsHelper.ReturnText(_inviteEmail.ElementAt(0), _byInviteEmail);

    public string ReturnName(string attributeValue) => ActionsHelper.ReturnAttributeValue(_name, _byName, attributeValue);

    public string ReturnProjectManager(string attributeValue) => ActionsHelper.ReturnAttributeValue(_projectManager, _byProjectManager, attributeValue);

    public string ReturnStartDate(string attributeValue) => ActionsHelper.ReturnAttributeValue(_startDate, _byTextInput, attributeValue);

    public void WaitUntilInternalProjectIdIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byInternalProjectId);

    public void WaitUntilInviteEmailIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byInviteEmail);

    public void WaitUntilNameExists() => WaitHelper.WaitUntilElementExists(_byName);

    public void WaitUntilNameVisible() => WaitHelper.WaitUntilElementIsVisible(_byName);

    public void WaitUntilPopUpInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byPopUp);
    
    public void WaitUntilSaveButtonVisible() => WaitHelper.WaitUntilElementIsVisible(_bySaveButton);

    public string ReturnDescription() => ActionsHelper.ReturnAttributeValue(_description, _byDescription, "value");

    public string ReturnEndDate() => ActionsHelper.ReturnAttributeValue(_endDate, _byTextInput, "value");

    public string ReturnInternalProjectId() => ActionsHelper.ReturnAttributeValue(_internalProjectId, _byInternalProjectId, "value");

    public string ReturnName() => ActionsHelper.ReturnAttributeValue(_name, _byName, "value");

    public string ReturnStartDate() => ActionsHelper.ReturnAttributeValue(_startDate, _byTextInput, "value");

    public void WaitUntilTextToBePresentInElementValue(string projectName) => WaitHelper.WaitUntilTextToBePresentInElementValue(_byName, projectName);

    public void WaitForDelay() => ActionsHelper.IsElementVisible(_byDelay, Times.ONE_HUNDRED_MS);
  }
}
