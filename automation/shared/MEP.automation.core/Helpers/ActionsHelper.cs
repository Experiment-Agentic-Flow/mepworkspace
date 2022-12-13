using MEP.automation.core.Values;
using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;

namespace MEP.automation.core.Helpers
{
  public class ActionsHelper
  {
    private WebDriverManager _webDriverManager;
    private WaitHelper _waitHelper;

    public ActionsHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _waitHelper = new WaitHelper(_webDriverManager);
    }

    public void BackspaceAndSendKeys(IWebElement elementName, string Text, double maxWaitMs = Times.MINUTE)
    {
      Click(elementName, maxWaitMs);
      elementName.SendKeys(Keys.Backspace);
      elementName.SendKeys(Text);
    }

    public void Clear(By locator, IWebElement elementName, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementIsVisibleAndClickable(locator, maxWaitMs);
      elementName.Clear();
    }

    public void ClearAndSendKeys(IWebElement elementName, string Text, double maxWaitMs = Times.MINUTE)
    {
      Click(elementName, maxWaitMs);
      elementName.Clear();
      elementName.SendKeys(Text);
    }

    // experimental code to possibly help with stale element exception
    public void ClearAndSendKeys(Func<IWebElement> elementName, string Text, double maxWaitMs = Times.MINUTE)
    {
      Click(elementName(), maxWaitMs);
      elementName().Clear();
      elementName().SendKeys(Text);
    }

    public void ClearAndSendKeys(By locator, IWebElement elementName, string Text, double maxWaitMs = Times.MINUTE)
    {
      Clear(locator, elementName, maxWaitMs);
      SendKeys(elementName, Text, maxWaitMs);
    }

    public void Click(By locator, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementIsVisibleAndClickable(locator, maxWaitMs);
      _webDriverManager.WebDriver.FindElement(locator).Click();
    }

    public void Click(By locator, IWebElement elementName, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementIsVisibleAndClickable(locator, maxWaitMs);
      elementName.Click();
    }

    public void Click(IWebElement elementName, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementToBeClickable(elementName, maxWaitMs);
      elementName.Click();
    }

    // experimental code to possibly help with stale element exception
    public void Click(Func<IWebElement> elementName, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementToBeClickable(elementName(), maxWaitMs);
      elementName().Click();
    }

    public void ClickByIndex(IReadOnlyCollection<IWebElement> elementNames, int index, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementToBeClickable(elementNames.ElementAt(index), maxWaitMs);
      elementNames.ElementAt(index).Click();
    }

    public void ClickOnMatchingText(IWebElement elementName, string matchingText, IReadOnlyCollection<IWebElement> elementNames)
    {
      _waitHelper.WaitUntilElementToBeClickable(elementName);
      elementNames.First(x => x.Text == matchingText).Click();
    }

    public void ClickSpecificRecord(IReadOnlyCollection<IWebElement> elementNames, string recordName, double maxWaitMs = Times.MINUTE)
    {
     _waitHelper.WaitUntilElementToBeClickable(elementNames.ElementAt(0), maxWaitMs);
      elementNames.First(x => x.Text == recordName).Click();
    }

    public bool DoesElementExist(By locator, double maxWaitMs = Times.MINUTE)
    {
      try
      {
        _waitHelper.WaitUntilElementExists(locator, maxWaitMs);
        return true;
      }
      catch (System.Exception)
      {
        return false;
      }
    }

    public void DoubleClick(IWebElement elementName, By locator, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.MoveToElement(elementName).DoubleClick(elementName).Perform();
    }

    // experimental code to possibly help with stale element exception
    public void DoubleClick(Func<IWebElement> elementName, By locator, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.MoveToElement(elementName()).DoubleClick(elementName()).Perform();
    }

    public IWebElement GetElement(By locator, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      return _webDriverManager.WebDriver.FindElement(locator);
    }

    public string GetUrl() => _webDriverManager.WebDriver.Url;

    public void HitTabKey() => _webDriverManager.WebDriver.SwitchTo().ActiveElement().SendKeys(Keys.Tab);

    public bool IsElementDisplayed(IWebElement elementName, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementToBeClickable(elementName, maxWaitMs);
      return elementName.Displayed;
    }

    // experimental code to possibly help with stale element exception
    public bool IsElementDisplayed(Func<IWebElement> elementName, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementToBeClickable(elementName(), maxWaitMs);
      return elementName().Displayed;
    }

    public bool IsElementEnabled(IWebElement elementName)
    {
      try
      {
        _waitHelper.WaitUntilElementToBeClickable(elementName);
        return true;
      }
      catch (System.Exception)
      {
        return false;
      }
    }

    public bool IsElementInvisible(By locator, double maxWaitMs = Times.MINUTE)
    {
      try
      {
        _waitHelper.WaitUntilElementIsInvisible(locator, maxWaitMs);
        return true;
      }
      catch (System.Exception)
      {
        return false;
      }
    }

    public bool IsElementVisible(By locator, double maxWaitMs = Times.MINUTE)
    {
      try
      {
        _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
        return true;
      }
      catch (System.Exception)
      {
        return false;
      }
    }

    public bool IsElementTextPresent(IWebElement element, string text, double maxWaitMs = Times.MINUTE)
    {
      try
      {
        _waitHelper.WaitUntilTextToBePresentInElement(element, text, maxWaitMs);
        return true;
      }
      catch (System.Exception)
      {
        return false;
      }
    }

    public void MoveToElement(IWebElement elementName, By locator, double maxWaitMs = Times.MINUTE)
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      actions.MoveToElement(elementName).Perform();
    }

    // experimental code to possibly help with stale element exception
    public void MoveToElement(Func<IWebElement> elementName, By locator, double maxWaitMs = Times.MINUTE)
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      actions.MoveToElement(elementName()).Perform();
    }

    public void MoveToElementAtOffsetClick(IWebElement elementName, By locator, int x, int y, double maxWaitMs = Times.MINUTE)
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      actions.MoveToElement(elementName, x, y).Click().Build().Perform();
    }


    public string ReturnAttributeValue(IWebElement elementName, By locator, string attributeName, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      return elementName.GetAttribute(attributeName);
    }

    // experimental code to possibly help with stale element exception
    public string ReturnAttributeValue(Func<IWebElement> elementName, By locator, string attributeName, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      return elementName().GetAttribute(attributeName);
    }

    //Is this method needed? Not used? Also, By locator and maxWaitMs not used in method
    public List<string> ReturnAttributeValues(IReadOnlyCollection<IWebElement> elementNames, By locator, string attributeName, double maxWaitMs = Times.MINUTE)
    {
      List<string> result = new List<string>();
      foreach (IWebElement element in elementNames)
      {
        result.Add(element.GetAttribute(attributeName));
      }
      return result;
    }

    public int ReturnCount(IReadOnlyCollection<IWebElement> elementNames, By locator, double maxWaitMs = Times.MINUTE)
    {
      try
      {
        _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
        return elementNames.Count;
      }
      catch (System.Exception)
      {
        return 0;
      }
    }

    // experimental code to possibly help with stale element exception
    public int ReturnCount(Func<IReadOnlyCollection<IWebElement>> elementNames, By locator, double maxWaitMs = Times.MINUTE)
    {
      try
      {
        _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
        return elementNames().Count;
      }
      catch (System.Exception)
      {
        return 0;
      }
    }

    public int ReturnCount(IList<IWebElement> elementNames, By locator, double maxWaitMs = Times.MINUTE)
    {
      try
      {
        _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
        return elementNames.Count;
      }
      catch (System.Exception)
      {
        return 0;
      }
    }

    public string ReturnCssValue(IWebElement elementName, By locator, string propName, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      return elementName.GetCssValue(propName);
    }

    public bool ReturnIsElementSelected(IWebElement elementName, By locator, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      return elementName.Selected;
    }

    public string ReturnText(IWebElement elementName, By locator, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      return elementName.Text;
    }

    // experimental code to possibly help with stale element exception
    public string ReturnText(Func<IWebElement> elementName, By locator, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      return elementName().Text;
    }

    //Is this method needed? Not used? Also, By locator and maxWaitMs not used in method
    public List<string> ReturnTexts(IReadOnlyCollection<IWebElement> elementNames, By locator, double maxWaitMs = Times.MINUTE)
    {
      List<string> result = new List<string>();
      foreach (IWebElement element in elementNames)
      {
        result.Add(element.Text);
      }
      return result;
    }

    public void SendKeys(IWebElement elementName, string Text, double maxWaitMs = Times.MINUTE)
    {
      Click(elementName, maxWaitMs);
      elementName.SendKeys(Text);
    }

    // experimental code to possibly help with stale element exception
    public void SendKeys(Func<IWebElement> elementName, string Text, double maxWaitMs = Times.MINUTE)
    {
      Click(elementName(), maxWaitMs);
      elementName().SendKeys(Text);
    }

    public void UploadFile(IWebElement elementName, string filePath)
    {
      var absolutePath = Path.GetFullPath(filePath);
      elementName.SendKeys(absolutePath);
    }

    public void PressDownArrowKey()
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.SendKeys(Keys.ArrowDown).Perform();
    }

    public void PressPageDownKey()
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.SendKeys(Keys.PageDown).Perform();
    }

    public void PressDisconnectedShortcutKey()
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.KeyDown("g").Perform();
    }
  }
}
