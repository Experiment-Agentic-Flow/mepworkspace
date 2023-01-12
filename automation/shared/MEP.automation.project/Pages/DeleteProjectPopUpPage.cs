using MEP.automation.core;
using OpenQA.Selenium;

namespace MEP.automation.project.Pages
{
  public class DeleteProjectPopUpPage : BasePageModel
  {
    public DeleteProjectPopUpPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {

    }

    // *********************************                   By Elements                   *****************************************************
    private By _byModalCancel = By.Id("modalCancel");
    private By _byModalSubmit = By.Id("modalSubmit");   
   

    // *********************************                   Methods                       *****************************************************
    public void ClickYesDeleteButtonInPrompt() => ActionsHelper.Click(_byModalSubmit);

    public void ClickCancelButtonInPrompt() => ActionsHelper.Click(_byModalCancel);
  }
}
