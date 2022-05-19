using MEP.automation.core;
using MEP.automation.core.Helper;
using MEP.automation.core.Pages;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using TechTalk.SpecFlow;

namespace hcui_e2e.Pages.TakeoffOptions
{
  [Binding]
  public class TakeoffOptionsPage : BasePageModel
  {
    private IWebElement _continueWithoutDrawingButton => WebDriver.FindElement(By.Id("btnNavigateTicksheet"));
    private IWebElement _continueWithDrawingButton => WebDriver.FindElement(By.Id("btnNavigateDrawings"));

    public TakeoffOptionsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }
    public void ClickContinueWithoutDrawingButton()
    {
      WaitHelper.WaitUntilUrlContains("takeoff-options", Times.MINUTE);
      ActionsHelper.Click(_continueWithoutDrawingButton);
    }
    public void ClickContinueWithDrawingButton() => ActionsHelper.Click(_continueWithDrawingButton);
  }

}
