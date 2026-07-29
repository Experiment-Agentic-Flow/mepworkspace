using MEP.automation.core.Values;
using OpenQA.Selenium;
using OpenQA.Selenium.Support.UI;
using SeleniumExtras.WaitHelpers;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;

namespace MEP.automation.core.Helpers
{
  public class WaitHelper
  {
    private WebDriverWait _wait;
    private WebDriverManager _webDriverManager;

    public WaitHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _wait = new WebDriverWait(_webDriverManager.WebDriver, TimeSpan.FromMilliseconds(Times.MINUTE));
    }

    public void PowerNap(string size = "small")
    {
      if (size == "small") Thread.Sleep(100);
      if (size == "medium") Thread.Sleep(300);
      if (size == "large") Thread.Sleep(1000);
      if (size == "xlarge") Thread.Sleep(2000);
    }

    // WaitUntil for Boolean Conditions
    // CI/CD Issue: Flakiness detected due to race conditions in data updates.
    // Some values take longer to update in UI, leading to inconsistent test failures.
    // Introduced an explicit wait mechanism to allow data synchronization.
    public bool WaitUntil(Func<IWebDriver, bool> condition, double maxWaitMs = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);

      return _wait.Until(driver =>
      {
        try
        {
          return condition(driver);
        }
        catch (StaleElementReferenceException)
        {
          return false;
        }
      });
    }

    public IWebElement WaitUntil(Func<IWebDriver, IWebElement> condition, double maxWaitMs = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);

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

    public IReadOnlyCollection<IWebElement> WaitUntilAllElementsArePresent(By locator, double maxWaitMs = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);
      var element = _wait.Until(ExpectedConditions.PresenceOfAllElementsLocatedBy(locator));
      return element;
    }

    public IReadOnlyCollection<IWebElement> WaitUntilAllElementsAreVisible(By locator, double maxWaitMs = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);
      var element = _wait.Until(ExpectedConditions.VisibilityOfAllElementsLocatedBy(locator));
      return element;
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

    public IWebElement WaitUntilElementExists(By locator, double maxWaitMS = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMS);
      var element = _wait.Until(ExpectedConditions.ElementExists(locator));
      return element;
    }

    public IWebElement WaitUntilElementIsClickable(By locator, double maxWaitMs = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);

      var element = _wait.Until(ExpectedConditions.ElementToBeClickable(locator));
      return element;
    }

    public void WaitUntilElementIsInvisible(By locator, double maxWaitMs = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);
      _wait.Until(ExpectedConditions.InvisibilityOfElementLocated(locator));
    }

    public void WaitUntilElementAtIndexIsInvisible(By locator, int index, double maxWaitMs = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);
      _wait.Until(driver =>
      {
        var elements = driver.FindElements(locator);
        if (elements.Count > index)
        {
          return !elements[index].Displayed;
        }
        return true; // If the element doesn't exist, consider it invisible
      });
    }

    public void WaitUntilElementAtIndexIsVisible(By locator, int index, double maxWaitMs = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);

      _wait.Until(driver =>
      {
        try
        {
          var elements = driver.FindElements(locator);
          if (elements.Count <= index) return false;

          return elements[index].Displayed;
        }
        catch (StaleElementReferenceException)
        {
          return false;
        }
      });
    }

    public IWebElement WaitUntilElementAtIndexWithEqualTextIsVisible(By locator, string elementText, int index, double maxWaitMs = Times.MINUTE)
    {
      return WaitUntil(driver =>
      {
        var elements = driver.FindElements(locator);
        var visibleElements = elements.Where(el => el.Displayed).ToList();

        if (index < visibleElements.Count)
        {
          var targetElement = visibleElements[index];
          if (!string.IsNullOrEmpty(targetElement.Text) && string.Equals(targetElement.Text.Trim(), elementText.Trim(), StringComparison.OrdinalIgnoreCase))
          {
            return targetElement;
          }
        }

        return null;
      }, maxWaitMs);
    }

    public IWebElement WaitUntilElementIsVisible(By locator, double maxWaitMs = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);
      var element = _wait.Until(ExpectedConditions.ElementIsVisible(locator));
      return element;
    }

    public void WaitUntilElementStalenessOf(IWebElement element, double maxWaitMs = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);
      _wait.Until(ExpectedConditions.StalenessOf(element));
    }

    public void WaitUntilElementToBeClickable(By locator, double maxWaitMs = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);
      _wait.Until(ExpectedConditions.ElementToBeClickable(locator));
    }

    [Obsolete("Please use By instead of IWebElement")]
    public void WaitUntilElementToBeClickable(IWebElement elementName, double maxWaitMs = Times.MINUTE)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);
      _wait.Until(ExpectedConditions.ElementToBeClickable(elementName));
    }

    public IWebElement WaitUntilElementWithEqualTextIsClickable(By locator, string exactText, double maxWaitMs = Times.MINUTE)
    {
      return WaitUntil(driver =>
      {
        var elements = driver.FindElements(locator);
        return elements.FirstOrDefault(el => IsElementClickable(el) && exactText.Equals(el.Text));
      });
    }

    public IWebElement WaitUntilElementValueWithEqualTextIsClickable(By locator, string exactText, double maxWaitMs = Times.MINUTE)
    {
      return WaitUntil(driver =>
      {
        var elements = driver.FindElements(locator);
        return elements.FirstOrDefault(el => IsElementClickable(el) && exactText.Equals(el.GetAttribute("value")));
      }, maxWaitMs);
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

    public void WaitUntilTextToBePresentInElementValueIndex(By locator, string text, double maxWaitMs = Times.MINUTE, int? index = null)
    {
      if (index.HasValue)
      {
        var elements = _webDriverManager.WebDriver.FindElements(locator);
        if (elements.Count > 0 && index.Value < elements.Count)
        {
          // Wait for text to be present in the element at the provided index
          _wait.Until(ExpectedConditions.TextToBePresentInElementValue(elements[index.Value], text));
        }
      }
      else
      {
        // If no index is provided, just wait for the first matching element
        _wait.Until(ExpectedConditions.TextToBePresentInElementValue(locator, text));
      }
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

    public void WaitUntilInnerTextToBePresentInElementIndex(By locator, string expectedText, double maxWaitMs = Times.MINUTE, int? index = null)
    {
      _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);

      _wait.Until(driver =>
      {
        try
        {
          var elements = driver.FindElements(locator);
          int targetIndex = index ?? 0;

          if (elements == null || elements.Count == 0 || targetIndex >= elements.Count)
          {
            return false;
          }

          var targetElement = elements[targetIndex];

          // Check inner text (not HTML value attribute) 
          return string.Equals(targetElement.Text.Trim(), expectedText.Trim(), StringComparison.OrdinalIgnoreCase);
        }
        catch (StaleElementReferenceException)
        {
          return false;
        }
      });
    }
  }
}
