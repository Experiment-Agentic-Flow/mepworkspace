using MEP.automation.core;
using MEP.automation.core.Pages;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using System.Threading;

namespace hcui_e2e.Pages.NavigationMenu
{
  public class NavigationMenuPage : BasePageModel
  {
    private IWebElement _leftSideBar => WebDriver.FindElement(By.Id("left-sidebar"));
    private IWebElement _summaryLink => _leftSideBar.FindElement(By.CssSelector("#menuSummary > div > span.menu-text"));
    private IWebElement _closeoutLink => _leftSideBar.FindElement(By.CssSelector("#menuCloseout > span.expanded-container > span"));
    private IWebElement _labourLink => _leftSideBar.FindElement(By.Id("menuLabor"));
    public NavigationMenuPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }
    public void ClickSummaryLink()
    {
      Thread.Sleep(2000);
      ActionsHelper.Click(_summaryLink);
    }
    public void ClickCloseoutLink()
    {
      Thread.Sleep(5000);
      ActionsHelper.Click(_closeoutLink);
    }
    public void ClickLabourLink()
    {
      ActionsHelper.Click(_labourLink);
      WaitHelper.WaitUntilElementIsVisible(By.Id("crewRateBtn"), Times.MINUTE);
    }
  }
}
