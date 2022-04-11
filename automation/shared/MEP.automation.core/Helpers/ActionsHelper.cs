using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;
using System.Collections.Generic;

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
    public void Click(IWebElement elementName)
    {
      _waitHelper.WaitUntilElementToBeClickable(elementName);
      elementName.Click();
    }
    public void SendKeys(IWebElement elementName, string Text)
    {
      Click(elementName);
      elementName.Clear();
      elementName.SendKeys(Text);
    }

    public void MoveToElement(IWebElement elementName, By locator)
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);

      _waitHelper.WaitUntilElementIsVisible(locator);
      actions.MoveToElement(elementName);
    }
    public void DoubleClick(IWebElement elementName)
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.MoveToElement(elementName).DoubleClick(elementName).Perform();
    }

    public string ReturnText(IWebElement elementName, By locator)
    {
      _waitHelper.WaitUntilElementIsVisible(locator);
      return elementName.Text;
    }

    public int ReturnCount(IReadOnlyCollection<IWebElement> elementNames, By locator, int maxWaitMs)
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

    public bool IsElementInvisible(By locator, int maxWaitMs)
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

    public bool IsElementVisible(By locator, int maxWaitMs)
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

    public bool IsElementTextPresent(IWebElement element, string text)
    {
      try
        {
        _waitHelper.WaitUntilTextToBePresentInElement(element, text);
        return true;
        }
        catch (System.Exception)
      {
        return false;
      }
    }

  }
}
