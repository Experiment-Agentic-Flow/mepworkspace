using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Pages;
using OpenQA.Selenium;
using MEP.automation.core.Values;

namespace hcui_e2e.Pages.NavigationMenu
{
  public class NavigationMenuPage : BasePageModel
  {
    private By _bySummaryLink = By.CssSelector("#menuSummary > div > span.menu-text");
    private By _byCloseoutLink = By.CssSelector("#menuCloseout > span.expanded-container > span");
    private IWebElement _leftSideBar => WebDriver.FindElement(By.Id("left-sidebar"));
    private IWebElement _summaryLink => _leftSideBar.FindElement(_bySummaryLink);
    private IWebElement _closeoutLink => _leftSideBar.FindElement(_byCloseoutLink);
    private IWebElement _labourLink => _leftSideBar.FindElement(By.Id("menuLabor"));
    public NavigationMenuPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }
    public void ClickSummaryLink()
    {
      WaitHelper.WaitUntilElementIsVisible(By.CssSelector("#menuSummary > div > span.menu-text"), Times.MINUTE);
      ActionsHelper.Click(_summaryLink);
      WaitHelper.WaitUntilElementIsVisible(By.Id("summary-download-bom"), Times.MINUTE);
    }
    public void ClickCloseoutLink()
    {
      WaitHelper.WaitUntilElementIsVisible(By.CssSelector("#menuCloseout > span.expanded-container > span"), Times.MINUTE);
      ActionsHelper.Click(_closeoutLink);
    }

    public void ClickLabourLink()
    {
      ActionsHelper.Click(_labourLink);
      WaitHelper.WaitUntilElementIsVisible(By.Id("crewRateBtn"), Times.MINUTE);
    }

  }
}
