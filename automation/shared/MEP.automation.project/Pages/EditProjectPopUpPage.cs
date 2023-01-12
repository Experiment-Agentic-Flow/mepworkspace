using System.Collections.Generic;
using System.Linq;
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
    private By _byAccountId = By.Id("accountProjectId");
    private By _byAddress = By.Id("projectAddress");
    private By _byCancelButton = By.Id("btnCancelProject");
    private By _byDescription = By.Id("projectDescription");  
    private By _byEndDateClear = By.CssSelector("#endDate .dx-icon.dx-icon-clear");
    private By _byEndDateTextInput = By.CssSelector("#endDate .dx-texteditor-input");
    private By _byEstimator = By.Id("estimator");
    private By _byInternalProjectId = By.Id("internalProjectId");
    private By _byInviteEmail = By.Id("emailDisplayValue");
    private By _byInviteEmailClear = By.CssSelector("[class=\"ticons ticons-clear\"]");
    private By _byInviteEmailInput = By.CssSelector("div.ng-input input");
    private By _byName = By.Id("projectName");
    private By _byPopUp = By.CssSelector("div.dx-toolbar.dx-widget.dx-visibility-change-handler.dx-collection.dx-popup-title");
    private By _byProjectManager = By.Id("projectManager");
    private By _bySaveButton = By.Id("btnCreateProject");
    private By _byDateClear = By.CssSelector("[class='dx-icon dx-icon-clear']");
    private By _byTextInput = By.CssSelector("[class='dx-texteditor-input']");
        
    
    // *********************************         IReadOnlyCollection<IWebElement         *****************************************************
    private IReadOnlyCollection<IWebElement> _inviteEmail => WebDriver.FindElements(_byInviteEmail);


    // *********************************                   Methods                       *****************************************************
    public void ClickCancelButton() => ActionsHelper.Click(_byCancelButton);

    public void ClickInviteEmailClear() => ActionsHelper.Click(_byInviteEmailClear);    

    public void ClickSaveButton() => ActionsHelper.Click(_bySaveButton);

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

    public string ReturnAccountId(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byAccountId, attributeValue);

    public string ReturnAddress(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byAddress, attributeValue);

    public int ReturnCountOfEmailAddress() => ActionsHelper.ReturnCount(_inviteEmail, _byInviteEmail);

    public string ReturnDescription(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byDescription, attributeValue);

    public string ReturnEndDate(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byEndDateTextInput, attributeValue);

    public string ReturnEstimator(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byEstimator, attributeValue);

    public string ReturnInternalProjectId(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byInternalProjectId, attributeValue);

    public string ReturnInviteEmail() => ActionsHelper.ReturnText(_inviteEmail.ElementAt(0), _byInviteEmail);

    public string ReturnName(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byName, attributeValue);

    public string ReturnProjectManager(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byProjectManager, attributeValue);

    public string ReturnStartDate(string attributeValue) => ActionsHelper.ReturnAttributeValue(_byTextInput, attributeValue);    

    public void WaitUntilInternalProjectIdIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byInternalProjectId);

    public void WaitUntilInviteEmailIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byInviteEmail);

    public void WaitUntilNameExists() => WaitHelper.WaitUntilElementExists(_byName);

    public void WaitUntilNameVisible() => WaitHelper.WaitUntilElementIsVisible(_byName);

    public void WaitUntilPopUpInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byPopUp);
    
    public void WaitUntilSaveButtonVisible() => WaitHelper.WaitUntilElementIsVisible(_bySaveButton);    

    public void WaitUntilTextToBePresentInElementValue(string projectName) => WaitHelper.WaitUntilTextToBePresentInElementValue(_byName, projectName);  
  }
}
