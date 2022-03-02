using MEP.automation.core;
using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;

namespace MEP.automation.core.Helper
{
  public class ActionsHelper
  {
    private WebDriverManager _webDriverContext;
    private WaitHelper _waitHelper;
    public ActionsHelper(WebDriverManager webDriverContext)
    {
      _webDriverContext = webDriverContext;
      _waitHelper = new WaitHelper(_webDriverContext);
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
      Actions actions = new Actions(_webDriverContext.WebDriver);

      _waitHelper.WaitUntilElementIsVisible(locator);
      actions.MoveToElement(elementName);
    }
  }
}
