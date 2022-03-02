using MEP.automation.core.Pages;
using MEP.automation.core.Steps.Logon;
using OpenQA.Selenium;
using OpenQA.Selenium.Support.UI;
using System;

namespace MEP.automation.core.Helper
  {
  public class WaitHelper : PageBase
    {
    private WebDriverContext _webDriverContext;
    private WebDriverWait _wait;
    public WaitHelper(WebDriverContext webDriverContext) : base(webDriverContext)
      {
      _webDriverContext = webDriverContext;
      _wait = new WebDriverWait(_webDriverContext.WebDriver, TimeSpan.FromSeconds(240));
      }
    public void WaitUntilUrlContains(string urlText)
      {
      _wait.Until(SeleniumExtras.WaitHelpers.ExpectedConditions.UrlContains(urlText));
      }

    public void WaitUntilElementToBeClickable(IWebElement ElementName)
      {
      _wait.Until(SeleniumExtras.WaitHelpers.ExpectedConditions.ElementToBeClickable(ElementName));
      }
    public void WaitUntilElementIsVisible(By locator)
      {
      _wait.Until(SeleniumExtras.WaitHelpers.ExpectedConditions.ElementIsVisible(locator));
      }
    }
  }
