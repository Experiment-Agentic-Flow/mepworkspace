using MEP.automation.core;
using MEP.automation.core.Pages;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.AuditTrail
{
  public class AuditTrailPage : BasePageModel
  {
    private IWebElement _customItemsLink => WebDriver.FindElement(By.Id("estimateTakeoffCustomItem"));
    public AuditTrailPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }
    public void ClickCustomItemsLink()
    {
      WaitHelper.WaitUntilUrlContains("/estimate-takeoff/audit-trail", Times.MINUTE);
      ActionsHelper.Click(_customItemsLink);
    }
  }
}
