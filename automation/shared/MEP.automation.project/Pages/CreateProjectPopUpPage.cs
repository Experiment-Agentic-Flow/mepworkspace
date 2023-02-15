using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace MEP.automation.project.Pages
{
  public class CreateProjectPopUpPage : BasePageModel
  {
    public CreateProjectPopUpPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region By Locators

    // *********************************                   By Elements                   *****************************************************
    private By _byAccountId = By.Id("accountProjectId");
    private By _byAddress = By.Id("projectAddress");
    private By _byCancelButton = By.Id("btnCancelProject");
    private By _byCreateButton = By.Id("btnCreateProject");
    private By _byDescription = By.Id("projectDescription");
    private By _byEndDateTextInput = By.CssSelector("#endDate .dx-texteditor-input");
    private By _byEstimator = By.Id("estimator");
    private By _byInternalId = By.Id("internalProjectId");
    private By _byInviteEmail = By.CssSelector("div.ng-input input");
    private By _byManager = By.Id("projectManager");
    private By _byName = By.Id("projectName");
    private By _byPagePopUpTitle = By.CssSelector("div.dx-toolbar.dx-widget.dx-visibility-change-handler.dx-collection.dx-popup-title");
    private By _byPagePopUp = By.CssSelector("div.dx-overlay-content.dx-popup-normal.dx-resizable.dx-popup-flex-height");
    private By _byTextInput = By.CssSelector("[class=\"dx-texteditor-input\"]");

    #endregion

    #region Methods

    // *********************************                   Methods                       *****************************************************

    public void ClickCancelButton() => ActionsHelper.Click(_byCancelButton);

    public void ClickCreateButton() => ActionsHelper.Click(_byCreateButton);
    
    public void EnterAccountId(string AccountId) => ActionsHelper.SendKeys(_byAccountId, AccountId);

    public void EnterAddress(string Address) => ActionsHelper.SendKeys(_byAddress, Address);

    public void EnterEndDate(string EndDate) => ActionsHelper.SendKeys(_byEndDateTextInput, EndDate);

    public void EnterEstimator(string Estimator) => ActionsHelper.SendKeys(_byEstimator, Estimator);

    public void EnterInternalId(string InternalId) => ActionsHelper.SendKeys(_byInternalId, InternalId);

    public void EnterInviteEmail(string InviteEmail) => ActionsHelper.SendKeys(_byInviteEmail, InviteEmail);

    public void EnterManager(string Manager) => ActionsHelper.SendKeys(_byManager, Manager);

    public void EnterProjectDescription(string ProjectDescription) => ActionsHelper.SendKeys(_byDescription, ProjectDescription);

    public void EnterProjectName(string ProjectName)
    {
      ActionsHelper.SendKeys(_byName, ProjectName);
      ActionsHelper.HitTabKey();
    }

    public void EnterStartDate(string StartDate) => ActionsHelper.SendKeys(_byTextInput, StartDate);

    public string GetCreateProjectPopUpTitle() => ActionsHelper.ReturnText(_byPagePopUpTitle);

    public bool IsCreateProjectPopUpDisplayed() => ActionsHelper.IsElementDisplayed(_byPagePopUp);

    public bool IsCreateProjectPopUpNotDisplayed() => ActionsHelper.IsElementInvisible(_byPagePopUp);

    public void WaitUntilCancelButtonIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byCancelButton);

    public void WaitUntilCreateButtonIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byCreateButton);

    public void WaitUntilCreateProjectPopUpIsNotVisible() => WaitHelper.WaitUntilElementIsInvisible(_byPagePopUp);

    public void WaitUntilCreateProjectPopUpIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byPagePopUp);
    
    #endregion
  }
}
