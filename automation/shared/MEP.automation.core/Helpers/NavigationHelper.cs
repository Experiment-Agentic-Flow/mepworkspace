using MEP.automation.core.Configuration;
using OpenQA.Selenium;
using System;
using System.Threading;

namespace MEP.automation.core.Helpers
{
  public class NavigationHelper
  {
    private readonly ActionsHelper _actionsHelper;
    private readonly WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;

    public NavigationHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _waitHelper = new WaitHelper(_webDriverManager);
      _actionsHelper = new ActionsHelper(_webDriverManager);
    }

    [Obsolete("Please use By instead of IWebElement")]
    public void ClickOnNavigationLink(IWebElement elementName)
    {
      _actionsHelper.Click(elementName);
    }

    public void ClickOnNavigationLink(By locator) => _actionsHelper.Click(locator);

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

    public void SwitchBowserTabs(int indexTab)
    {
      var windows = _webDriverManager.WebDriver.WindowHandles;
      _webDriverManager.WebDriver.SwitchTo().Window(windows[indexTab]);
    }
  }
}
