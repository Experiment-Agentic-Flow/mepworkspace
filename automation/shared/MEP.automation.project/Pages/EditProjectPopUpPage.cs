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
    private By _byCancelButton = By.Id("btnCancelProject");
    private By _byDescription = By.Id("projectDescription");   
    private By _byEndDate = By.Id("endDate");
    private By _byInternalProjectId = By.Id("internalProjectId");
    private By _byInviteEmail = By.Id("emailDisplayValue");
    private By _byName = By.Id("projectName");
    private By _byPagePopUp = By.CssSelector("div.dx-toolbar.dx-widget.dx-visibility-change-handler.dx-collection.dx-popup-title");
    private By _bySaveButton = By.Id("btnCreateProject");
    private By _byStartDate = By.Id("startDate");
    private By _byTextInput = By.CssSelector("[class=\"dx-texteditor-input\"]");


    // *********************************                   IWebElements                  *****************************************************
    private IWebElement _cancelButton => WebDriver.FindElement(_byCancelButton);
    private IWebElement _description => WebDriver.FindElement(_byDescription);
    private IWebElement _endDate => WebDriver.FindElement(_byEndDate).FindElement(_byTextInput);
    private IWebElement _internalProjectId => WebDriver.FindElement(_byInternalProjectId);
    private IWebElement _inviteEmail => WebDriver.FindElement(_byInviteEmail);
    private IWebElement _name => WebDriver.FindElement(_byName);
    private IWebElement _saveButton => WebDriver.FindElement(_bySaveButton);
    private IWebElement _startDate => WebDriver.FindElement(_byStartDate).FindElement(_byTextInput);


    // *********************************                   Methods                       *****************************************************
    public void ClickCancelButton() => ActionsHelper.Click(_cancelButton);

    public void ClickSaveButton() => ActionsHelper.Click(_saveButton);
    
    public void EditProjectName(string ProjectName) => ActionsHelper.ClearAndSendKeys(_name, ProjectName);    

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
  }
}
