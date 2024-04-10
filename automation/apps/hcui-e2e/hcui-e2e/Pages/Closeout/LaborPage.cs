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
    #endregion By locators

    #region methods 
    public void ClickDirectLabor()
    {
      WaitHelper.WaitUntilElementToBeClickable(_byDirectLaborButton);
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byDirectLaborButton);
    }
    public bool IsDirectLaborButtonVisible() => ActionsHelper.IsElementVisible(_byDirectLaborButton);

    #endregion methods
  }
}
