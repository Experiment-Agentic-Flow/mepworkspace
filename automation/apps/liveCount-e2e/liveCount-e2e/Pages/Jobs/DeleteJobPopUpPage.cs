<<<<<<< HEAD
=======
using MEP.automation.core.Helpers;
>>>>>>> develop
using MEP.automation.core;
using TechTalk.SpecFlow;
using OpenQA.Selenium;

namespace liveCount_e2e.Pages.Jobs
{
  [Binding]
  public class DeleteJobPopUpPage : BasePageModel
  {
    public DeleteJobPopUpPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    //Elements
    private IWebElement ConfirmJobDelete => WebDriver.FindElement(By.Id("modalSubmit"));
    private IWebElement CancelJobDelete => WebDriver.FindElement(By.Id("modalCancel"));

    //Methods
    public void ClickConfirmJobDelete() => ActionsHelper.Click(ConfirmJobDelete);
    public void ClickCancelJobDelete() => ActionsHelper.Click(CancelJobDelete);

  }
}

