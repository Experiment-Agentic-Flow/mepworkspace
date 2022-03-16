using MEP.automation.core;
using System;
using System.Collections.Generic;
using System.Text;

namespace hcui_e2e.Helper
{
  public class EstimatesHelper
  {
    private WebDriverManager _webDriverManager;
    public EstimatesHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
    }
    public string GetUrl()
    {
      return _webDriverManager.WebDriver.Url;
    }
  }
}
