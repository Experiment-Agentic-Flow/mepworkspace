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

    // *********************************                   IWebElements                  *****************************************************
    private IWebElement _cancelButtonInModalDialog => WebDriver.FindElement(_byModalCancel);
    private IWebElement _yesDeleteButtonInModalDialog => WebDriver.FindElement(_byModalSubmit);

    // *********************************                   Methods                       *****************************************************
    public void ClickYesDeleteButtonInPrompt()
    {     
      WaitHelper.WaitUntilElementIsVisible(_byModalSubmit);
      ActionsHelper.Click(() => _yesDeleteButtonInModalDialog);
    }

    public void ClickCancelButtonInPrompt()
    {
      WaitHelper.WaitUntilElementIsVisible(_byModalCancel);
      ActionsHelper.Click(() => _cancelButtonInModalDialog);
    }
  }
}
