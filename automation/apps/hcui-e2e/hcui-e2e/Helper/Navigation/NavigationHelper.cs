using MEP.automation.core;
using MEP.automation.core.Helper;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Text;

namespace hcui_e2e.Helper.Navigation
{
  public class NavigationHelper
  {
    private WebDriverManager _webDriverManager;
    private WaitHelper _waitHelper;
    protected ActionsHelper ActionsHelper { get; private set; }
    public NavigationHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _waitHelper = new WaitHelper(_webDriverManager);
    }
    public void ClickOnNavigationLink(IWebElement elementName)
    {
      ActionsHelper = new ActionsHelper(_webDriverManager);
      ActionsHelper.Click(elementName);
    }
  }
}
