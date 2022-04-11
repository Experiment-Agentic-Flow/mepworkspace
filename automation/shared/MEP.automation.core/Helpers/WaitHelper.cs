using OpenQA.Selenium;
using OpenQA.Selenium.Support.UI;
using System;

namespace MEP.automation.core.Helper
{
  public class WaitHelper
  {
    private WebDriverManager _webDriverManager;
    private WebDriverWait _wait;
    public WaitHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _wait = new WebDriverWait(_webDriverManager.WebDriver, TimeSpan.FromSeconds(30));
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

    public void WaitUntilElementIsVisible(By locator, int maxWaitMs)
    {
      _wait.Timeout = TimeSpan.FromSeconds(maxWaitMs);
      _wait.Until(SeleniumExtras.WaitHelpers.ExpectedConditions.ElementIsVisible(locator));
    }

    public void WaitUntilElementIsInvisible(By locator, int maxWaitMs)
    {
      _wait.Timeout = TimeSpan.FromSeconds(maxWaitMs);
      _wait.Until(SeleniumExtras.WaitHelpers.ExpectedConditions.InvisibilityOfElementLocated(locator));
    }
    public void WaitUntilElementStalenessOf(IWebElement element)
    {
      _wait.Until(SeleniumExtras.WaitHelpers.ExpectedConditions.StalenessOf(element));
    }

    public void WaitUntilTextToBePresentInElement(IWebElement element, string text)
    {
      _wait.Until(SeleniumExtras.WaitHelpers.ExpectedConditions.TextToBePresentInElement(element, text));
    }
  }
}
