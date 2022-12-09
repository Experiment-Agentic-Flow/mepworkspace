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
    private readonly WebDriverManager _webDriverManager;
    private readonly WaitHelper _waitHelper;

    public ActionsHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _waitHelper = new WaitHelper(_webDriverManager);
    }

    public IWebElement BackspaceAndSendKeys(By locator, string text, double maxWaitMs = Times.MINUTE)
    {
      var element = Click(locator, maxWaitMs);
      element.SendKeys(Keys.Backspace);
      element.SendKeys(text);
      return element;
    }

    [Obsolete("Please use By instead of IWebElement")]
    public void BackspaceAndSendKeys(IWebElement elementName, string text, double maxWaitMs = Times.MINUTE)
    {
      Click(elementName, maxWaitMs);
      elementName.SendKeys(Keys.Backspace);
      elementName.SendKeys(text);
    }

    public IWebElement Clear(By locator, double maxWaitMs = Times.MINUTE)
    {
      var element = _waitHelper.WaitUntilElementIsClickable(locator, maxWaitMs);
      element.Clear();
      return element;
    }

    [Obsolete("Please use only By instead of IWebElement")]
    public void Clear(By locator, IWebElement elementName, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementIsClickable(locator, maxWaitMs);
      elementName.Clear();
    }

    public IWebElement ClearAndSendKeys(By locator, string text, double maxWaitMs = Times.MINUTE)
    {
      var element = Clear(locator, maxWaitMs);
      element.SendKeys(text);
      return element;
    }

    [Obsolete("Please use By instead of IWebElement")]
    public void ClearAndSendKeys(IWebElement elementName, string Text, double maxWaitMs = Times.MINUTE)
    {
      Click(elementName, maxWaitMs);
      elementName.Clear();
      elementName.SendKeys(Text);
    }

    [Obsolete("Please use By instead of Func<IWebElement>")]
    public void ClearAndSendKeys(Func<IWebElement> elementName, string Text, double maxWaitMs = Times.MINUTE)
    {
      Click(elementName(), maxWaitMs);
      elementName().Clear();
      elementName().SendKeys(Text);
    }

    [Obsolete("Please use only By. No need to pass IWebElement")]
    public void ClearAndSendKeys(By locator, IWebElement elementName, string text, double maxWaitMs = Times.MINUTE)
    {
      ClearAndSendKeys(locator, text, maxWaitMs);
    }

    public IWebElement Click(By locator, int locatorIndex, double maxWaitMs = Times.MINUTE)
    {
      var element = _waitHelper.WaitUntilElementIsClickable(locator, locatorIndex, maxWaitMs);
      element.Click();
      return element;
    }

    public IWebElement Click(By locator, double maxWaitMs = Times.MINUTE)
    {
      var element = _waitHelper.WaitUntilElementIsClickable(locator, maxWaitMs);
      element.Click();
      return element;
    }

    [Obsolete("Please use only By. No need to pass IWebElement")]
    public void Click(By locator, IWebElement elementName, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementIsClickable(locator, maxWaitMs);
      elementName.Click();
    }

    [Obsolete("Please use By instead of IWebElement")]
    public void Click(IWebElement elementName, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementToBeClickable(elementName, maxWaitMs);
      elementName.Click();
    }

    [Obsolete("Please use By instead of Func<IWebElement>")]
    public void Click(Func<IWebElement> elementName, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementToBeClickable(elementName(), maxWaitMs);
      elementName().Click();
    }

    [Obsolete("Please use By instead of IWebElement")]
    public void ClickByIndex(IReadOnlyCollection<IWebElement> elementNames, int index, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementToBeClickable(elementNames.ElementAt(index), maxWaitMs);
      elementNames.ElementAt(index).Click();
    }

    public void ClickOnEqualText(By locator, string text)
    {
      var element = _waitHelper.WaitUntilElementWithEqualTextIsClickable(locator, text);
      element.Click();
    }

    [Obsolete("Please use ClickOnEqualText instead (use By instead of IWebElement)")]
    public void ClickOnMatchingText(IWebElement elementName, string matchingText, IReadOnlyCollection<IWebElement> elementNames)
    {
      _waitHelper.WaitUntilElementToBeClickable(elementName);
      elementNames.First(x => x.Text == matchingText).Click();
    }

    [Obsolete("Please use ClickOnEqualText instead (use By instead of IReadOnlyCollection<IWebElement>)")]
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
      catch (Exception)
      {
        return false;
      }
    }

    public void DoubleClick(By locator, double maxWaitMs = Times.MINUTE)
    {
      var element = _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.MoveToElement(element).DoubleClick(element).Perform();
    }

    [Obsolete("Please use only By. No need to pass IWebElement")]
    public void DoubleClick(IWebElement elementName, By locator, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.MoveToElement(elementName).DoubleClick(elementName).Perform();
    }

    [Obsolete("Please use only By. No need to pass Func<IWebElement>")]
    public void DoubleClick(Func<IWebElement> elementName, By locator, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.MoveToElement(elementName()).DoubleClick(elementName()).Perform();
    }

    public string GetUrl() => _webDriverManager.WebDriver.Url;

    public void HitTabKey() => _webDriverManager.WebDriver.SwitchTo().ActiveElement().SendKeys(Keys.Tab);

    // TODO: implement alternative without IWebElement
    public bool IsElementDisplayed(IWebElement elementName, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementToBeClickable(elementName, maxWaitMs);
      return elementName.Displayed;
    }

    // TODO: implement alternative without IWebElement
    public bool IsElementDisplayed(Func<IWebElement> elementName, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementToBeClickable(elementName(), maxWaitMs);
      return elementName().Displayed;
    }

    // TODO: implement alternative without IWebElement
    public bool IsElementEnabled(IWebElement elementName)
    {
      try
      {
        _waitHelper.WaitUntilElementToBeClickable(elementName);
        return true;
      }
      catch (Exception)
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
      catch (Exception)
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
      catch (Exception)
      {
        return false;
      }
    }

    // TODO: implement alternative without IWebElement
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

    public IWebElement MoveToElement(By locator, double maxWaitMs = Times.MINUTE)
    {
      var element = _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);

      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.MoveToElement(element).Perform();

      return element;
    }

    [Obsolete("Please use only By. No need to pass IWebElement")]
    public void MoveToElement(IWebElement elementName, By locator, double maxWaitMs = Times.MINUTE)
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      actions.MoveToElement(elementName).Perform();
    }

    [Obsolete("Please use only By. No need to pass Func<IWebElement>")]
    public void MoveToElement(Func<IWebElement> elementName, By locator, double maxWaitMs = Times.MINUTE)
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      actions.MoveToElement(elementName()).Perform();
    }

    public IWebElement MoveToElementAtOffsetClick(By locator, int offsetX, int offsetY, double maxWaitMs = Times.MINUTE)
    {
      var element = _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);

      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.MoveToElement(element, offsetX, offsetY).Click().Build().Perform();

      return element;
    }

    [Obsolete("Please use only By. No need to pass IWebElement")]
    public void MoveToElementAtOffsetClick(IWebElement elementName, By locator, int offsetX, int offsetY, double maxWaitMs = Times.MINUTE)
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      actions.MoveToElement(elementName, offsetX, offsetY).Click().Build().Perform();
    }

    // TODO: implement alternative without IWebElement
    public string ReturnAttributeValue(IWebElement elementName, By locator, string attributeName, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      return elementName.GetAttribute(attributeName);
    }

    // TODO: implement alternative without IWebElement
    public string ReturnAttributeValue(Func<IWebElement> elementName, By locator, string attributeName, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      return elementName().GetAttribute(attributeName);
    }

    // TODO: By locator and maxWaitMs not used in method
    public List<string> ReturnAttributeValues(IReadOnlyCollection<IWebElement> elementNames, By locator, string attributeName, double maxWaitMs = Times.MINUTE)
    {
      List<string> result = new List<string>();
      foreach (IWebElement element in elementNames)
      {
        result.Add(element.GetAttribute(attributeName));
      }
      return result;
    }

    // TODO: implement alternative without IWebElement
    public int ReturnCount(IReadOnlyCollection<IWebElement> elementNames, By locator, double maxWaitMs = Times.MINUTE)
    {
      try
      {
        _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
        return elementNames.Count;
      }
      catch (Exception)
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
      catch (Exception)
      {
        return 0;
      }
    }

    // TODO: implement alternative without IWebElement
    public int ReturnCount(IList<IWebElement> elementNames, By locator, double maxWaitMs = Times.MINUTE)
    {
      try
      {
        _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
        return elementNames.Count;
      }
      catch (Exception)
      {
        return 0;
      }
    }

    // TODO: implement alternative without IWebElement
    public string ReturnCssValue(IWebElement elementName, By locator, string propName, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      return elementName.GetCssValue(propName);
    }

    // TODO: implement alternative without IWebElement
    public bool ReturnIsElementSelected(IWebElement elementName, By locator, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      return elementName.Selected;
    }

    // TODO: implement alternative without IWebElement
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

    // TODO: By locator and maxWaitMs not used in method
    public List<string> ReturnTexts(IReadOnlyCollection<IWebElement> elementNames, By locator, double maxWaitMs = Times.MINUTE)
    {
      List<string> result = new List<string>();
      foreach (IWebElement element in elementNames)
      {
        result.Add(element.Text);
      }
      return result;
    }

    public void ClickAndSendKeys(By locator, int locatorIndex, string text, double maxWaitMs = Times.MINUTE)
    {
      var element = Click(locator, locatorIndex, maxWaitMs);
      element.SendKeys(text);
    }

    public void ClickAndSendKeys(By locator, string text, double maxWaitMs = Times.MINUTE)
    {
      var element = Click(locator, maxWaitMs);
      element.SendKeys(text);
    }

    [Obsolete("Please use ClickAndSendKeys instead (use By instead of IWebElement)")]
    public void SendKeys(IWebElement elementName, string Text, double maxWaitMs = Times.MINUTE)
    {
      Click(elementName, maxWaitMs);
      elementName.SendKeys(Text);
    }

    [Obsolete("Please use ClickAndSendKeys instead (use By instead of Func<IWebElement>)")]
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
  }
}
