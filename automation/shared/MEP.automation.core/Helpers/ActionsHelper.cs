using MEP.automation.core.Values;
using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;
using System.Collections.Generic;
using System.Linq;
using System.Threading;

namespace MEP.automation.core.Helper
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
    public string GetUrl()
    {
      Thread.Sleep(2000);
      return _webDriverManager.WebDriver.Url;
    }
    public void Click(IWebElement elementName, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementToBeClickable(elementName, maxWaitMs);
      elementName.Click();
    }

    public void DblClick(IWebElement elementName, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementToBeClickable(elementName, maxWaitMs);
      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.MoveToElement(elementName).DoubleClick(elementName).Perform();
    }
    public void SendKeys(IWebElement elementName, string Text, double maxWaitMs = Times.MINUTE)
    {
      Click(elementName, maxWaitMs);
      elementName.SendKeys(Text);
    }

    public void ClearAndSendKeys(IWebElement elementName, string Text, double maxWaitMs = Times.MINUTE)
    {
      Click(elementName, maxWaitMs);
      elementName.Clear();
      elementName.SendKeys(Text);
    }

    public void BackspaceAndSendKeys(IWebElement elementName, string Text, double maxWaitMs = Times.MINUTE)
    {
      Click(elementName, maxWaitMs);
      elementName.SendKeys(Keys.Backspace);
      elementName.SendKeys(Text);
    }

    public void MoveToElement(IWebElement elementName, By locator, double maxWaitMs = Times.MINUTE)
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);

      _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      actions.MoveToElement(elementName);
    }
    public void DoubleClick(IWebElement elementName, By locator, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.MoveToElement(elementName).DoubleClick(elementName).Perform();
    }

    public string ReturnText(IWebElement elementName, By locator, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementIsVisible(locator, maxWaitMs);
      return elementName.Text;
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

    public bool IsElementDisplayed(IWebElement elementName, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementToBeClickable(elementName, maxWaitMs);
      return elementName.Displayed;
    }

    public void ClickSpecificRecord(IReadOnlyCollection<IWebElement> elementNames, string recordName, double maxWaitMs = Times.MINUTE)
    {
      _waitHelper.WaitUntilElementToBeClickable(elementNames.ElementAt(0), maxWaitMs);
      elementNames.First(x => x.Text == recordName).Click();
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
    //      public void SelectFavoritesList(string listName) => _allFavoritesListsNames.First(x => x.Text == listName).Click();
    public void ClickOnMatchingText(IWebElement elementName, string matchingText, IReadOnlyCollection<IWebElement> elementNames)
    {
      _waitHelper.WaitUntilElementToBeClickable(elementName);

      elementNames.First(x => x.Text == matchingText).Click();
    }

  }
}
