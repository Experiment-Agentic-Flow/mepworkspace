using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
using System.Threading;

namespace MEP.automation.core.Helpers
{
  public class NavigationHelper
  {
    private WebDriverManager _webDriverManager;
    private WaitHelper _waitHelper;
    protected ActionsHelper ActionsHelper { get; private set; }
    public NavigationHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _waitHelper = new WaitHelper(_webDriverManager);
    }
    public void ClickOnNavigationLink(IWebElement elementName)
    {
      ActionsHelper = new ActionsHelper(_webDriverManager);
      ActionsHelper.Click(elementName);
    }
    public string GetCurrentUrl()
    {
      Thread.Sleep(2000);
      return _webDriverManager.WebDriver.Url;
    }

    public string GetExpectedUrl(string expectedUrlString)
    {
      var env = ConfigurationHelper.EnvironmentConfiguration;
      return env.BaseUrl + expectedUrlString;
    }
  }
}
