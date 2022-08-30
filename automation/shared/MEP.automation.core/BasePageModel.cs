using MEP.automation.core.Helpers;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace MEP.automation.core.Pages
{
  public abstract class BasePageModel
  {
    public IWebDriver WebDriver { get; set; }
    protected ActionsHelper ActionsHelper { get; private set; }
    protected WaitHelper WaitHelper { get; private set; }
    protected NavigationHelper NavigationHelper { get; private set; }
    public BasePageModel(WebDriverManager webDriverManager)
    {
      this.WebDriver = webDriverManager.WebDriver;
      ActionsHelper = new ActionsHelper(webDriverManager);
      WaitHelper = new WaitHelper(webDriverManager);
      NavigationHelper = new NavigationHelper(webDriverManager);
    }
  }
}
