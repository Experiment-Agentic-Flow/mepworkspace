using MEP.automation.core.Helpers;
using MEP.automation.core;
using OpenQA.Selenium;
using System.Collections.Generic;

namespace hcui_e2e.Pages.Closeout
{
  public class CloseoutPage : BasePageModel
  {
    public CloseoutPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By locators
    private By _byTotalLaborHours = By.CssSelector(".total-value");
    private By _byProjectTotal = By.CssSelector(".total-value");
    #endregion By locators

    #region methods 
    public string ReturnTotalLaborHours()
    {
      List<string> totalLaborHours = ActionsHelper.ReturnTextFromWebElementsCollection(_byTotalLaborHours);
      return totalLaborHours[0];
    }
    public string ReturnProjectTotal()
    {
      List<string> projectTotal = ActionsHelper.ReturnTextFromWebElementsCollection(_byProjectTotal);
      return projectTotal[1];
    }
    #endregion methods
  }
}
