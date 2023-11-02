using MEP.automation.core;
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

    private By _byCostTypeCombobox = By.CssSelector("button[id*='CostTypes' i]");

    public void ClickCostTypeCombobox(int index) => ActionsHelper.Click(_byCostTypeCombobox, index);

  }
}
