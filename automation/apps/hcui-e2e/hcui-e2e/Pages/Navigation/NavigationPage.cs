using MEP.automation.core;
using MEP.automation.core.Pages;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.Navigation
{
  public class NavigationPage : BasePageModel
  {
    public NavigationPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }
    //Elements
    private IWebElement _estimatesMenu => WebDriver.FindElement(By.Id("menuEstimates"));

    //Methods
    public void ClickEstimatesMenu()
    {
      ActionsHelper.Click(_estimatesMenu);
    }
  }
}
