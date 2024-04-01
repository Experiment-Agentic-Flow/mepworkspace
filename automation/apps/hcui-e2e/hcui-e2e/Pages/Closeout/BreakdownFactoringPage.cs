using MEP.automation.core;
using OpenQA.Selenium;
using System.Collections.Generic;

namespace hcui_e2e.Pages.Closeout
{
  public class BreakdownFactoringPage : BasePageModel
  {
    public BreakdownFactoringPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By locators
    private By _byGlobalFactor = By.CssSelector("[data-test-field=\"globalFactor\"]");
    private By _byGlobalAdjHours = By.CssSelector("[data-test-field=\"globalAdjHoursDisplay\"]");
    private By _byGlobalFactorTxtBox = By.CssSelector("[aria-colindex = '2'] [class='dx-texteditor-input']");
    private By _byBreakdownFactoringContent = By.Id("gridContainerGlobalFactor");
    private By _byUnFactoredLaborHours = By.CssSelector(".closeout-footer .closeout-footer-value");
    private By _byTotalLaborFactor = By.CssSelector(".closeout-footer .closeout-footer-value");
    private By _byTotalLaborHours = By.CssSelector(".closeout-footer .closeout-footer-value");
    private By _byBackToLaborLink = By.CssSelector("#estimateCloseout #btnBackToLabor");
    #endregion By locators

    #region methods
    public void EnterGlobalFactor(string globalFactor)
    {
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byGlobalFactor);
      ActionsHelper.SendKeys(_byGlobalFactorTxtBox, globalFactor + Keys.Enter);
    }
    public void WaitUntilBreakdownFactoringContentIsVisible() => ActionsHelper.IsElementVisible(_byBreakdownFactoringContent);
    public string ReturnGlobalAdjHours() => ActionsHelper.ReturnText(_byGlobalAdjHours);
    public string ReturnUnFactoredLaborHours()
    {
      List<string> unFactoredLaborHours = ActionsHelper.ReturnTextFromWebElementsCollection(_byUnFactoredLaborHours);
      return unFactoredLaborHours[0];
    }
    public string ReturnTotalLaborFactor()
    {
      List<string> totalLaborFactor = ActionsHelper.ReturnTextFromWebElementsCollection(_byTotalLaborFactor);
      return totalLaborFactor[1];
    }
    public string ReturnTotalLaborHours()
    {
      List<string> _totalLaborHours = ActionsHelper.ReturnTextFromWebElementsCollection(_byTotalLaborHours);
      return _totalLaborHours[2];
    }
    public void ClickBackToLaborLink() => ActionsHelper.Click(_byBackToLaborLink);
    #endregion methods
  }
}
