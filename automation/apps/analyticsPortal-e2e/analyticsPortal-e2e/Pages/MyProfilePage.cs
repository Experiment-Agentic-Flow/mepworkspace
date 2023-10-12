using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace analyticsPortal_e2e.Pages
{
  internal class MyProfilePage : BasePageModel
  {
    private WebDriverManager _webDriverManager;

    public MyProfilePage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _webDriverManager = webDriverManager;
    }

    #region By Locators

    private By _byProfileModalTopHeader = By.Id("profileModal");
    private By _byProfileModalTitle = By.Id("profileTitle");   
    private By _byChooseCompanyNamefield = By.CssSelector("#chooseCompanyModal div:nth-child(1) > div");
    private By _byChooseCompanyAffiliate = By.Id("childCustomerId");
    private By _byChooseCompanyCancelButton = By.Id("chooseCompanyCancel");
    private By _byChooseCompanySaveButton = By.Id("chooseCompanySaveButton");
    private By _byMyProfileFirstLastName = By.CssSelector("app-provile > h4");
    private By _byMyProfileEmailAddress = By.Id("profileEmail");  
    private By _byMyProfileRole = By.Id("profileRole");
    private By _byMyProfileCompanyName = By.Id("profileCompanyName");
    private By _byChooseCustomerButton = By.Id("chooseCustomerButton");
    private By _byMyProfileCancelButton = By.Id("profileCloseButton"); 
    private By _byMyProfileSaveButton = By.Id("profileSaveButton");
    private By _byMyProfileJobTitle = By.Id("jobTitleModal");
    private By _byMyProfilePhoneNumber = By.Id("phoneNumberModal");

    #endregion By Locators

    #region Methods

    //public void ClickChooseCustomer() => ActionsHelper.Click(_byChooseCustomerButton);
    public string CaptureModalTitle() => ActionsHelper.ReturnText(_byProfileModalTitle);  
    public void ClickChooseCompanyCancel() => ActionsHelper.Click(_byChooseCompanyCancelButton);
    public string GetMyProfileEmailAddress() => ActionsHelper.ReturnText(_byMyProfileEmailAddress);
    public void ClickMyProfileCancelButton() => ActionsHelper.Click(_byMyProfileCancelButton);

    #endregion

  }
}
