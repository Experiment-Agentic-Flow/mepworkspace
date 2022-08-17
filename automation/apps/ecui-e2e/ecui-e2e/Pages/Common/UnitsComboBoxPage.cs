using MEP.automation.core;
using MEP.automation.core.Pages;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Pages.Common
{
  public class UnitsComboBoxPage : BasePageModel
  {
    public UnitsComboBoxPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    private IWebElement _unitComboInput => WebDriver.FindElement(By.CssSelector("//input[contains(@id,translate('unit', 'u', 'U')]"));
  }
}
