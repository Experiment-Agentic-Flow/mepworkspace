using MEP.automation.core;
using MEP.automation.core.Pages;
using OpenQA.Selenium;
using MEP.automation.core.Values;

namespace hcui_e2e.Pages.NavigationMenu
{
  public class NavigationMenuPage : BasePageModel
  {
    private By _bySummaryLink = By.CssSelector("#menuSummary");
    private By _byCloseoutLink = By.CssSelector("#menuCloseout");
    private By _byLaborLink = By.Id("menuLabor");

    public NavigationMenuPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }
    public void ClickSummaryLink()
    {
      ActionsHelper.Click(_bySummaryLink);
      WaitHelper.WaitUntilElementIsVisible(By.Id("summary-download-bom"), Times.MINUTE);
    }
    public void ClickCloseoutLink()
    {
      ActionsHelper.Click(_byCloseoutLink);
    }

    public void ClickLabourLink()
    {
      ActionsHelper.Click(_byLaborLink);
      WaitHelper.WaitUntilElementIsVisible(By.Id("crewRateBtn"), Times.MINUTE);
    }
  }
}
