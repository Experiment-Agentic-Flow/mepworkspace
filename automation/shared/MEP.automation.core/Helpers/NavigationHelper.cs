using MEP.automation.core.Helper;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Text;

namespace MEP.automation.core.Helpers
{
  public class NavigationHelper
  {
    private WebDriverManager _webDriverManager;
    private WaitHelper _waitHelper;
    public NavigationHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _waitHelper = new WaitHelper(_webDriverManager);
    }
    public void ClickOnNavigationLink(IWebElement elementName)
    {
      elementName.Click();
    }
  }
}
