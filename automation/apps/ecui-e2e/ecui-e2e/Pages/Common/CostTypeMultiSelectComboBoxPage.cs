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
  public class CostTypeMultiSelectComboBoxPage : BasePageModel
  {
    public CostTypeMultiSelectComboBoxPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    // IReadOnlyCollection<IWebElement> elements

    private IReadOnlyCollection<IWebElement> _costTypeCombobox => WebDriver.FindElements(By.CssSelector("button[id*='CostTypes' i]"));

    public void ClickCostTypeCombobox(int index) => ActionsHelper.ClickByIndex(_costTypeCombobox, index);
  }
}
