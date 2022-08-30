using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using TechTalk.SpecFlow;

namespace hcui_e2e.Pages.TakeoffOptions
{
  [Binding]
  public class TakeoffOptionsPage : BasePageModel
  {
    private By _byContinueWithoutDrawingButton = By.Id("btnNavigateTicksheet");
    private IWebElement _continueWithoutDrawingButton => WebDriver.FindElement(_byContinueWithoutDrawingButton);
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

    public void WaitForPageLoad()
    {
      WaitHelper.WaitUntilUrlContains("/takeoff-options");
      WaitHelper.WaitUntilElementIsVisible(_byContinueWithoutDrawingButton, Times.MINUTE);
      WaitHelper.WaitUntilElementToBeClickable(_continueWithDrawingButton);
    }
  }
}
