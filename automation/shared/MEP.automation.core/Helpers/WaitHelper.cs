using MEP.automation.core.Values;
using OpenQA.Selenium;
using OpenQA.Selenium.Support.UI;
using System;

namespace MEP.automation.core.Helpers
{
  public class WaitHelper
  {
    private WebDriverManager _webDriverManager;
    private WebDriverWait _wait;
    public WaitHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _wait = new WebDriverWait(_webDriverManager.WebDriver, TimeSpan.FromMilliseconds(Times.MINUTE));
    }

    public void WaitUntilElementExists(By locator, double maxWaitMS = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(Times.MINUTE);
      _wait.Until(SeleniumExtras.WaitHelpers.ExpectedConditions.ElementExists(locator));
    }
    public void WaitUntilUrlContains(string urlText, double maxWaitMs = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);
      _wait.Until(SeleniumExtras.WaitHelpers.ExpectedConditions.UrlContains(urlText));
    }
    public void WaitUntilElementToBeClickable(IWebElement elementName, double maxWaitMs = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);
      _wait.Until(SeleniumExtras.WaitHelpers.ExpectedConditions.ElementToBeClickable(elementName));
    }

    public void WaitUntilElementIsVisible(By locator, double maxWaitMs = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);
      _wait.Until(SeleniumExtras.WaitHelpers.ExpectedConditions.ElementIsVisible(locator));
    }

    public void WaitUntilElementIsVisibleAndClickable(By locator, double maxWaitMs = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);
      _wait.Until(SeleniumExtras.WaitHelpers.ExpectedConditions.ElementIsVisible(locator));
      _wait.Until(SeleniumExtras.WaitHelpers.ExpectedConditions.ElementToBeClickable(locator));
    }


    public void WaitUntilElementIsInvisible(By locator, double maxWaitMs = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);
      _wait.Until(SeleniumExtras.WaitHelpers.ExpectedConditions.InvisibilityOfElementLocated(locator));
    }
    public void WaitUntilElementStalenessOf(IWebElement element, double maxWaitMs = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);
      _wait.Until(SeleniumExtras.WaitHelpers.ExpectedConditions.StalenessOf(element));
    }

    public void WaitUntilTextToBePresentInElement(IWebElement element, string text, double maxWaitMs = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);
      _wait.Until(SeleniumExtras.WaitHelpers.ExpectedConditions.TextToBePresentInElement(element, text));
    }
    public void WaitUntilElementAttributeValueIsNotEqual(By locator, String attribute, String value, double maxWaitMs = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);
      _wait.Until(d => d.FindElement(locator).GetAttribute(attribute) != value);
    }

    public void WaitUntilCountChanges(By locator, int countRetrievedBeforeChange, double maxWaitMs = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);
      _wait.Until(d => d.FindElements(locator).Count != countRetrievedBeforeChange);
    }

    public void WaitUntilCountIs(By locator, int expectedCount, double maxWaitMs = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);
      _wait.Until(d => d.FindElements(locator).Count == expectedCount);
    }

    public void WaitUntilVisibilityOfAllElementsLocatedBy(By locator, double maxWaitMs = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);
      _wait.Until(SeleniumExtras.WaitHelpers.ExpectedConditions.VisibilityOfAllElementsLocatedBy(locator));
    }
  }
}
