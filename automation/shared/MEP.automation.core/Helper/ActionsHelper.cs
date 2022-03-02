using MEP.automation.core.Pages;
using MEP.automation.core.Steps.Logon;
using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;

namespace MEP.automation.core.Helper
  {
  public class ActionsHelper : PageBase
    {
    private WebDriverContext _webDriverContext;
    public ActionsHelper(WebDriverContext webDriverContext) : base(webDriverContext)
      {
      _webDriverContext = webDriverContext;
      }
    public void Click(IWebElement ElementName)
      {
      WaitHelper waitHelper = new WaitHelper(_webDriverContext);

      waitHelper.WaitUntilElementToBeClickable(ElementName);
      ElementName.Click();
      }
    public void SendKeys(IWebElement ElementName, string Text)
      {
      Click(ElementName);
      ElementName.Clear();
      ElementName.SendKeys(Text);
      }

    public void MoveToElement(IWebElement ElementName, By locator)
      {
      Actions actions = new Actions(_webDriverContext.WebDriver);
      WaitHelper waitHelper = new WaitHelper(_webDriverContext);

      waitHelper.WaitUntilElementIsVisible(locator);
      actions.MoveToElement(ElementName);
      }
    }
  }
