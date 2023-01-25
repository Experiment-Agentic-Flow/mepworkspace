using MEP.automation.core.Values;
using OpenQA.Selenium;
using OpenQA.Selenium.Support.UI;
using SeleniumExtras.WaitHelpers;
using System;
using System.Linq;
using System.Threading;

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

    public void PowerNap(string size="small")
    {
      if (size == "small") Thread.Sleep(100);
      if (size == "medium") Thread.Sleep(300);
      if (size == "large") Thread.Sleep(1000);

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

    public void WaitUntilElementAttributeValueIsNotEqual(By locator, String attribute, String value, double maxWaitMs = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);
      _wait.Until(d => d.FindElement(locator).GetAttribute(attribute) != value);
    }

    public void WaitUntilElementExists(By locator, double maxWaitMS = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMS);
      _wait.Until(ExpectedConditions.ElementExists(locator));
    }

    public void WaitUntilElementIsInvisible(By locator, double maxWaitMs = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);
      _wait.Until(ExpectedConditions.InvisibilityOfElementLocated(locator));
    }

    public IWebElement WaitUntilElementIsVisible(By locator, double maxWaitMs = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);
      var element = _wait.Until(ExpectedConditions.ElementIsVisible(locator));
      return element;
    }

    /// <summary>
    /// Waits until the element found by the given locator is clickable: visible (displayed) and enabled.
    /// </summary>
    /// <returns>The found element (throws if not found or not clickable)</returns>
    public IWebElement WaitUntilElementIsClickable(By locator, double maxWaitMs = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);
      var element = _wait.Until(ExpectedConditions.ElementToBeClickable(locator));
      return element;
    }

    public IWebElement WaitUntilElementIsClickable(By locator, int locatorIndex, double maxWaitMs = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);
      var element = WaitUntilConditionWithIndex(locator, locatorIndex, ExpectedConditions.ElementToBeClickable);
      return element;
    }

    public void WaitUntilElementStalenessOf(IWebElement element, double maxWaitMs = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);
      _wait.Until(ExpectedConditions.StalenessOf(element));
    }

    public IWebElement WaitUntilElementWithEqualTextIsClickable(By locator, string exactText, double maxWaitMs = Times.MINUTE)
    {
      return WaitUntil(driver =>
      {
        var elements = driver.FindElements(locator);
        return elements.FirstOrDefault(el => IsElementClickable(el) && exactText.Equals(el.Text));
      });
    }

    [Obsolete("Please use By instead of IWebElement")]
    public void WaitUntilElementToBeClickable(IWebElement elementName, double maxWaitMs = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);
      _wait.Until(ExpectedConditions.ElementToBeClickable(elementName));
    }

    public void WaitUntilTextIsPresentInElementLocated(By locator, string text, double maxWaitMs = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);
      _wait.Until(ExpectedConditions.TextToBePresentInElementLocated(locator, text));
    }

    [Obsolete("Please use WaitUntilTextIsPresentInElementLocated instead (use By instead of IWebElement)")]
    public void WaitUntilTextToBePresentInElement(IWebElement element, string text, double maxWaitMs = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);
      _wait.Until(ExpectedConditions.TextToBePresentInElement(element, text));
    }

    public void WaitUntilTextToBePresentInElementValue(By locator, string text, double maxWaitMs = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);
      _wait.Until(ExpectedConditions.TextToBePresentInElementValue(locator, text));
    }

    public void WaitUntilUrlContains(string urlText, double maxWaitMs = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);
      _wait.Until(ExpectedConditions.UrlContains(urlText));
    }

    public void WaitUntilVisibilityOfAllElementsLocatedBy(By locator, double maxWaitMs = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);
      _wait.Until(ExpectedConditions.VisibilityOfAllElementsLocatedBy(locator));
    }

    private bool IsElementClickable(IWebElement el)
    {
      return el.Displayed && el.Enabled;
    }

    private IWebElement WaitUntil(Func<IWebDriver, IWebElement> condition)
    {
      return _wait.Until(driver =>
      {
        try
        {
          return condition(driver);
        }
        catch (StaleElementReferenceException)
        {
          return null;
        }
      });
    }

    private IWebElement WaitUntilConditionWithIndex(By locator, int locatorIndex, Func<IWebElement, Func<IWebDriver, IWebElement>> elementCondition)
    {
      var finalCondition = BuildConditionWithIndex(locator, locatorIndex, elementCondition);
      var element = WaitUntil(finalCondition);
      return element;
    }

    private static Func<IWebDriver, IWebElement> BuildConditionWithIndex(By locator, int index, Func<IWebElement, Func<IWebDriver, IWebElement>> elementCondition)
    {
      return (IWebDriver driver) =>
      {
        var webElements = driver.FindElements(locator);
        var webElement = webElements[index];
        return elementCondition(webElement)(driver);
      };
    }
  }
}
