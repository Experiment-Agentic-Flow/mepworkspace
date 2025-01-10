using MEP.automation.core.Helpers;
using MEP.automation.core;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.Closeout
{
  public class LaborPage :BasePageModel
  {
    public LaborPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By locators
    private By _byDirectLaborButton = By.Id("crewRateBtn");
    private By _byBreakdownFactoringButton = By.Id("breakBtn");
    private By _byIndirectLaborButton = By.Id("btnIndirectLaborStart");
    private By _byLaborCostValues = By.CssSelector(".col-2 strong");
    #endregion By locators

    #region methods 
    public void ClickDirectLabor()
    {
      WaitHelper.PowerNap("medium");
      WaitHelper.WaitUntilElementToBeClickable(_byDirectLaborButton);
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byDirectLaborButton);
    }
    public void ClickBreakdownFactoring()
    {
      WaitHelper.WaitUntilElementToBeClickable(_byBreakdownFactoringButton);
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byBreakdownFactoringButton);
    }
    public void ClickIndirectLabor()
    {
      WaitHelper.WaitUntilElementToBeClickable(_byIndirectLaborButton);
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byIndirectLaborButton);
    }
    public bool IsDirectLaborButtonVisible() => ActionsHelper.IsElementVisible(_byDirectLaborButton);
    public void WaitUntilValuesAreVisible() => WaitHelper.WaitUntilAllElementsAreVisible(_byLaborCostValues);
    #endregion methods
  }
}
