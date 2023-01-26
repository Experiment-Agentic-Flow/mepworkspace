using MEP.automation.core.Helpers;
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
    private By _byCancelJobDelete => By.Id("modalCancel");
    private By _byConfirmJobDelete => By.Id("modalSubmit");

    //Methods
    public void ClickConfirmJobDelete() => ActionsHelper.Click(_byConfirmJobDelete);
    public void ClickCancelJobDelete() => ActionsHelper.Click(_byCancelJobDelete);

  }
}

