using MEP.automation.core;
using OpenQA.Selenium;

namespace MEP.automation.project.Pages
{
  public class DeleteProjectPopUpPage : BasePageModel
  {
    public DeleteProjectPopUpPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {

    }

    #region By Elements

    // *********************************                   By Elements                   *****************************************************
    private By _byModalCancel = By.Id("modalCancel");
    private By _byModalSubmit = By.Id("modalSubmit");

    #endregion

    #region Methods

    // *********************************                   Methods                       *****************************************************

    public void ClickCancelButtonInPrompt() => ActionsHelper.Click(_byModalCancel);

    public void ClickYesDeleteButtonInPrompt() => ActionsHelper.Click(_byModalSubmit);
    
    #endregion
  }
}
