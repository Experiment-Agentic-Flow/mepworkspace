using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Reflection;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;
using OpenQA.Selenium.Support.UI;
using SeleniumExtras.WaitHelpers;

namespace MEP.automation.core.Helpers
{
  public class ActionsHelper
  {
    private readonly Actions _actions;
    private readonly WaitHelper _waitHelper;
    private readonly WebDriverManager _webDriverManager;
    private WebDriverWait _wait;

    public ActionsHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _wait = new WebDriverWait(_webDriverManager.WebDriver, TimeSpan.FromMilliseconds(Times.MINUTE));
      _waitHelper = new WaitHelper(_webDriverManager);
      _actions = new Actions(_webDriverManager.WebDriver);
    }

    public void Backspace(By locator, double maxWaitMs = Times.MINUTE)
    {
      var element = _waitHelper.WaitUntilElementIsClickable(locator, maxWaitMs);
      element.SendKeys(Keys.Backspace);
    }

    public void Clear(By locator, double maxWaitMs = Times.MINUTE)
    {
      var element = _waitHelper.WaitUntilElementIsClickable(locator, maxWaitMs);
      element.Clear();
    }

    [Obsolete("Please use only By. No need to pass IWebElement")]
    public void Clear(By locator, IWebElement elementName, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementIsClickable(locator, maxWaitMs);
      elementName.Clear();
    }

    // TODO: modify calls to this method to call Clear and SendKeys separately, by locator. check if Click is needed.
    [Obsolete("modify calls to this method to call Clear and SendKeys separately, by locator. check if Click is needed")]
    public void ClearAndSendKeys(IWebElement elementName, string Text, double maxWaitMs = Times.MINUTE)
    {
      Click(elementName, maxWaitMs);
      elementName.Clear();
      elementName.SendKeys(Text);
    }

    // TODO: modify calls to this method to call Clear and SendKeys separately, by locator.
    [Obsolete("modify calls to this method to call Clear and SendKeys separately, by locator")]
    public void ClearAndSendKeys(By locator, IWebElement elementName, string Text, double maxWaitMs = Times.MINUTE)
    {
      Clear(locator, elementName, maxWaitMs);
      SendKeys(elementName, Text, maxWaitMs);
    }

    #region Click Methods

    //NOTE: when clicking on an index of a collection, address the index name and pass the index number (example below)
    //example: ActionsHelper.Click(_byLinkExistingTakeoffAnnotationButton, index: 1);
    //example2: ActionsHelper.Click(_byFolderName, index: index);
    public void Click(By locator, int? index = null, double maxWaitMs = Times.MINUTE)
    {
      IWebElement element;

      if (index.HasValue)
      {
        element = _waitHelper.WaitUntilAllElementsArePresent(locator, maxWaitMs).ElementAt(index.Value);
        _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);
        _wait.Until(ExpectedConditions.ElementToBeClickable(element));
      }
      else
      {
        element = _waitHelper.WaitUntilElementIsClickable(locator, maxWaitMs);
      }
      element.Click();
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

    [Obsolete("Please use Click method that has string collection in signature and uses By instead of IWebElement")]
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

    #endregion Click Methods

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

    //NOTE: when clicking on an index of a collection, adress the index name and pass the index number (example below)
    //example: ActionsHelper.DoubleClick(_byLinkExistingTakeoffAnnotationButton, index: 1);
    //example2: ActionsHelper.DoubleClick(_byFolderName, index: index);
    public void DoubleClick(By locator, double maxWaitMs = Times.MINUTE, int? index = null)
    {
      IWebElement element;

      if (index.HasValue)
      {
        element = _waitHelper.WaitUntilAllElementsArePresent(locator, maxWaitMs).ElementAt(index.Value);
        _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);
        _wait.Until(ExpectedConditions.ElementToBeClickable(element));
      }
      else
      {
        element = _waitHelper.WaitUntilElementIsClickable(locator, maxWaitMs);
      }

      _actions.Reset();
      _actions.DoubleClick(element).Perform();
    }

    [Obsolete("Please use only By. No need to pass IWebElement")]
    public void DoubleClick(IWebElement elementName, By locator, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      _actions.Reset();
      _actions.DoubleClick(elementName).Perform();
    }

    public void DragAndDrop(By source, By target, int? indexSource = null, int? indexTarget = null, double maxWaitMs = Times.MINUTE)
    {
      IWebElement sourceElement;
      IWebElement targetElement;
      if (indexSource.HasValue && indexTarget.HasValue)
      {
        sourceElement = _waitHelper.WaitUntilAllElementsArePresent(source, maxWaitMs).ElementAt(indexSource.Value);
        targetElement = _waitHelper.WaitUntilAllElementsArePresent(target, maxWaitMs).ElementAt(indexTarget.Value);

        _wait.Until(ExpectedConditions.ElementToBeClickable(sourceElement));
        _wait.Until(ExpectedConditions.ElementToBeClickable(targetElement));
      }
      else
      {
        sourceElement = _waitHelper.WaitUntilElementIsClickable(source, maxWaitMs);
        targetElement = _waitHelper.WaitUntilElementIsClickable(target, maxWaitMs);
      }
      _actions.Reset();
      _actions.DragAndDrop(sourceElement, targetElement).Perform();
      _actions.Release();
    }

    public string GetUrl() => _webDriverManager.WebDriver.Url;

    // Example of SendKeys call that should be used - ActionsHelper.SendKeys(_byName, ProjectName + Keys.Tab);
    [Obsolete("Please add Keys.Tab to end of SendKeys Call instead of calling this method")]
    public void HitTabKey() => _webDriverManager.WebDriver.SwitchTo().ActiveElement().SendKeys(Keys.Tab);

    public bool IsElementDisplayed(By locator, double maxWaitMs = Times.MINUTE)
    {
      try
      {
        var element = _waitHelper.WaitUntilElementIsClickable(locator, maxWaitMs);
        return element.Displayed;
      }
      catch (Exception)
      {
        return false;
      }
    }

    [Obsolete("Please use only By. No need to pass IWebElement")]
    public bool IsElementDisplayed(IWebElement elementName, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementToBeClickable(elementName, maxWaitMs);
      return elementName.Displayed;
    }

    public bool IsElementEnabled(By locator, double maxWaitMs = Times.MINUTE)
    {
      try
      {
        _waitHelper.WaitUntilElementIsClickable(locator, maxWaitMs);
        return true;
      }
      catch (Exception)
      {
        return false;
      }
    }

    [Obsolete("Please use only By. No need to pass IWebElement")]
    public bool IsElementEnabled(IWebElement elementName, double maxWaitMs = Times.MINUTE)
    {
      try
      {
        _waitHelper.WaitUntilElementToBeClickable(elementName, maxWaitMs);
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

    // DO NOT DELETE due to zero references - instead move the calls from Obsolete method below to this one
    public bool IsElementTextPresent(By locator, string text, double maxWaitMs = Times.MINUTE)
    {
      try
      {
        _waitHelper.WaitUntilTextIsPresentInElementLocated(locator, text, maxWaitMs);
        return true;
      }
      catch (Exception)
      {
        return false;
      }
    }

    [Obsolete("Please use only By. No need to pass IWebElement")]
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

    public void MoveScrollbar(By locator, int[] coords)
    {
      var _scrollbar = _waitHelper.WaitUntilElementIsClickable(locator);
      _actions.Reset();
      _actions.MoveToElement(_scrollbar, coords[0], coords[1]).ClickAndHold()
        .MoveToElement(_scrollbar, coords[2], coords[3]).Release().Perform();
    }

    public void MoveToElement(By locator, double maxWaitMs = Times.MINUTE)
    {
      var element = _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      _actions.Reset();
      _actions.MoveToElement(element).Perform();
    }

    [Obsolete("Please use only By. No need to pass IWebElement")]
    public void MoveToElement(IWebElement elementName, By locator, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      _actions.Reset();
      _actions.MoveToElement(elementName).Perform();
    }

    public void MoveToElementByIndex(By locator, int index, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      var element = _waitHelper.WaitUntilAllElementsArePresent(locator, maxWaitMs);
      _actions.Reset();
      IWebElement elementByIndex = element.ElementAt(index);
      _actions.MoveToElement(elementByIndex).Perform();
    }

    public void MoveToLastElement(By locator, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      var elements = _waitHelper.WaitUntilAllElementsArePresent(locator, maxWaitMs);
      _actions.Reset();
      IWebElement lastElement = elements.Last();
      _actions.MoveToElement(lastElement).Perform();
    }

    public void PressDisconnectedShortcutKey()
    {
      _actions.Reset();
      _actions.KeyDown("g").Perform();
    }

    public void PressDownArrowKey()
    {
      _actions.Reset();
      _actions.SendKeys(Keys.ArrowDown).Perform();
    }

    public void PressPageDownKey()
    {
      _actions.Reset();
      _actions.SendKeys(Keys.PageDown).Perform();
    }

    public string ReturnAttributeValue(By locator, string attributeName, int? index = null, double maxWaitMs = Times.MINUTE)
    {
      IWebElement element;

      if (index.HasValue)
      {
        element = _waitHelper.WaitUntilAllElementsArePresent(locator, maxWaitMs).ElementAt(index.Value);
      }
      else
      {
        element = _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      }
      return element.GetAttribute(attributeName);
    }

    [Obsolete("Please use only By. No need to pass IWebElement")]
    public string ReturnAttributeValue(IWebElement elementName, By locator, string attributeName, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      return elementName.GetAttribute(attributeName);
    }

    public List<string> ReturnAttributeValueFromACollectionOfWebElements(By locator, string attributeName, double maxWaitMs = Times.MINUTE)
    {
      List<string> list = new List<string>();
      IReadOnlyCollection<IWebElement> elements = _waitHelper.WaitUntilAllElementsArePresent(locator, maxWaitMs);
      foreach (var ele in elements)
      {
        list.Add(ele.GetAttribute(attributeName));
      }
      return list;
    }

    [Obsolete("Please use only By. No need to pass IWebElement")]
    public List<string> ReturnAttributeValues(IReadOnlyCollection<IWebElement> elementNames, By locator, string attributeName, double maxWaitMs = Times.MINUTE)
    {
      List<string> result = new List<string>();
      foreach (IWebElement element in elementNames)
      {
        result.Add(element.GetAttribute(attributeName));
      }
      return result;
    }

    public int ReturnCount(By locator, double maxWaitMs = Times.MINUTE)
    {
      try
      {
        IReadOnlyCollection<IWebElement> elements = _waitHelper.WaitUntilAllElementsArePresent(locator, maxWaitMs);
        return elements.Count;
      }
      catch (Exception)
      {
        return 0;
      }
    }

    [Obsolete("Please use only By. No need to pass IWebElement")]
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

    [Obsolete("Please use only By. No need to pass IWebElement")]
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

    // DO NOT DELETE due to zero references - instead move the calls from Obsolete method below to this one
    public string ReturnCssValue(By locator, string propName, double maxWaitMs = Times.MINUTE)
    {
      var elementName = _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      return elementName.GetCssValue(propName);
    }

    [Obsolete("Please use only By. No need to pass IWebElement")]
    public string ReturnCssValue(IWebElement elementName, By locator, string propName, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      return elementName.GetCssValue(propName);
    }

    public bool ReturnIsElementSelected(By locator, double maxWaitMs = Times.MINUTE)
    {
      var elementName = _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      return elementName.Selected;
    }

    [Obsolete("Please use only By. No need to pass IWebElement")]
    public bool ReturnIsElementSelected(IWebElement elementName, By locator, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      return elementName.Selected;
    }

    //NOTE: when clicking on an index of a collection, address the index name and pass the index number (example below)
    //example: ActionsHelper.ReturnText(_byLinkExistingTakeoffAnnotationButton, index: 1);
    //example2: ActionsHelper.ReturnText(_byFolderName, index: index);
    public string ReturnText(By locator, int? index = null, double maxWaitMs = Times.MINUTE)
    {
      IWebElement element;

      if (index.HasValue)
      {
        element = _waitHelper.WaitUntilAllElementsArePresent(locator, maxWaitMs).ElementAt(index.Value);
      }
      else
      {
        element = _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      }
      return element.Text;
    }

    [Obsolete("Please use only By. No need to pass IWebElement")]
    public string ReturnText(IWebElement elementName, By locator, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      return elementName.Text;
    }

    [Obsolete("Please use only By. No need to pass IWebElement")]
    public List<string> ReturnTexts(IReadOnlyCollection<IWebElement> elementNames, By locator, double maxWaitMs = Times.MINUTE)
    {
      List<string> result = new List<string>();
      foreach (IWebElement element in elementNames)
      {
        result.Add(element.Text);
      }
      return result;
    }

    //NOTE: when clicking on an index of a collection, address the index name and pass the index number (example below)
    //example: ActionsHelper.Click(_byLinkExistingTakeoffAnnotationButton, index: 1);
    //example2: ActionsHelper.Click(_byFolderName, index: index);
    public void SendKeys(By locator, string text, int? index = null, double maxWaitMs = Times.MINUTE)
    {
      IWebElement element;

      if (index.HasValue)
      {
        element = _waitHelper.WaitUntilAllElementsArePresent(locator, maxWaitMs).ElementAt(index.Value);
        _wait.Timeout = TimeSpan.FromMilliseconds(maxWaitMs);
        if (element.Displayed)
        {
          _wait.Until(ExpectedConditions.ElementToBeClickable(element));
        }
      }
      else
      {
        element = _waitHelper.WaitUntilElementIsClickable(locator, maxWaitMs);
      }
      element.SendKeys(text);
    }

    [Obsolete("Please use SendKeys using By locator signature instead of IWebElement")]
    public void SendKeys(IWebElement elementName, string Text, double maxWaitMs = Times.MINUTE)
    {
      Click(elementName, maxWaitMs);
      elementName.SendKeys(Text);
    }

    public void UploadFile(By locator, string folder, string filename, double maxWaitMs = Times.MINUTE)
    {
      var separator = Path.DirectorySeparatorChar;
      var element = _waitHelper.WaitUntilElementExists(locator, maxWaitMs);
      var currentPath = Path.GetDirectoryName(Assembly.GetExecutingAssembly().Location);
      var uploadPath = $"{currentPath}{separator}{folder}{separator}{filename}";
      element.SendKeys(uploadPath);
    }

    [Obsolete("Please use only By. No need to pass IWebElement")]
    public void UploadFile(IWebElement elementName, string filePath)
    {
      var absolutePath = Path.GetFullPath(filePath);
      elementName.SendKeys(absolutePath);
    }
  }
}
