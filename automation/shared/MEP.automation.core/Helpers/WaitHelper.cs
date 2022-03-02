using OpenQA.Selenium;
using OpenQA.Selenium.Support.UI;
using System;

namespace MEP.automation.core.Helper
{
  public class WaitHelper
  {
    private WebDriverManager _webDriverContext;
    private WebDriverWait _wait;
    public WaitHelper(WebDriverManager webDriverContext)
    {
      _webDriverContext = webDriverContext;
      _wait = new WebDriverWait(_webDriverContext.WebDriver, TimeSpan.FromSeconds(30));
    }
    public void WaitUntilUrlContains(string urlText, int maxWaitMs)
    {
      _wait.Timeout = TimeSpan.FromSeconds(maxWaitMs);
      _wait.Until(SeleniumExtras.WaitHelpers.ExpectedConditions.UrlContains(urlText));
      _wait.Timeout = TimeSpan.FromSeconds(300);
    }

    public void WaitUntilElementToBeClickable(IWebElement elementName)
    {
      _wait.Until(SeleniumExtras.WaitHelpers.ExpectedConditions.ElementToBeClickable(elementName));
    }
    public void WaitUntilElementIsVisible(By locator)
    {
      _wait.Until(SeleniumExtras.WaitHelpers.ExpectedConditions.ElementIsVisible(locator));
    }
  }
}
