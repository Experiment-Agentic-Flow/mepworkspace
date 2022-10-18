using MEP.automation.core.Helpers;
using MEP.automation.core;
using OpenQA.Selenium;

namespace MEP.automation.project.Pages
{
  public class CreateProjectPopUpPage : BasePageModel
  {
    public CreateProjectPopUpPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    // *********************************                   By Elements                   *****************************************************       
    private By _byDescription = By.Id("projectDescription");
    private By _byEndDate = By.Id("endDate");   
    private By _byInviteEmail = By.CssSelector("div.ng-input input");
    private By _byName = By.Id("projectName");
    private By _byPagePopUp = By.CssSelector("div.dx-toolbar.dx-widget.dx-visibility-change-handler.dx-collection.dx-popup-title");
    private By _byStartDate = By.Id("startDate");
    private By _byTextInput = By.CssSelector("[class=\"dx-texteditor-input\"]");


    // *********************************                   IWebElements                  *****************************************************
    private IWebElement _accountId => WebDriver.FindElement(By.Id("accountProjectId"));
    private IWebElement _address => WebDriver.FindElement(By.Id("projectAddress"));
    private IWebElement _cancelButton => WebDriver.FindElement(By.Id("btnCancelProject"));
    public IWebElement _createButton => WebDriver.FindElement(By.Id("btnCreateProject"));
    private IWebElement _createProjectPopUpTitle => WebDriver.FindElement(_byPagePopUp);      
    private IWebElement _description => WebDriver.FindElement(_byDescription);    
    private IWebElement _endDate => WebDriver.FindElement(_byEndDate).FindElement(_byTextInput);    
    private IWebElement _estimator => WebDriver.FindElement(By.Id("estimator"));
    private IWebElement _internalId => WebDriver.FindElement(By.Id("internalProjectId"));
    private IWebElement _inviteEmail => WebDriver.FindElement(_byInviteEmail);
    private IWebElement _manager => WebDriver.FindElement(By.Id("projectManager"));
    private IWebElement _name => WebDriver.FindElement(_byName);    
    private IWebElement _startDate => WebDriver.FindElement(_byStartDate).FindElement(_byTextInput);



    // *********************************                   Methods                       *****************************************************

   
    public void ClickCancelButton() => ActionsHelper.Click(_cancelButton);

    public void ClickCreateButton() => ActionsHelper.Click(_createButton);

    public void EnterAccountId(string AccountId) => ActionsHelper.SendKeys(_accountId, AccountId);

    public void EnterAddress(string Address) => ActionsHelper.SendKeys(_address, Address);

    public void EnterEndDate(string EndDate) => ActionsHelper.SendKeys(_endDate, EndDate);

    public void EnterEstimator(string Estimator) => ActionsHelper.SendKeys(_estimator, Estimator);

    public void EnterInviteEmail(string InviteEmail) => ActionsHelper.SendKeys(_inviteEmail, InviteEmail);

    public void EnterInternalId(string InternalId) => ActionsHelper.SendKeys(_internalId, InternalId);

    public void EnterManager(string Manager) => ActionsHelper.SendKeys(_manager, Manager);

    public void EnterProjectDescription(string ProjectDescription) => ActionsHelper.SendKeys(_description, ProjectDescription);

    public void EnterProjectName(string ProjectName) => ActionsHelper.SendKeys(_name, ProjectName);

    public void EnterStartDate(string StartDate) => ActionsHelper.SendKeys(_startDate, StartDate);

    public string GetCreateProjectPopUpTitle() => ActionsHelper.ReturnText(_createProjectPopUpTitle, _byPagePopUp);

    public bool IsCreateProjectPopUpDisplayed()
    {
      ActionsHelper.MoveToElement(_createProjectPopUpTitle, _byPagePopUp);
      return ActionsHelper.IsElementDisplayed(_createProjectPopUpTitle);
    }
   
  }
}
