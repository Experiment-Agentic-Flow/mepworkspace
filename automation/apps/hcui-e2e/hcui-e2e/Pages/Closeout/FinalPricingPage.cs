using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.Closeout
{
  public class FinalPricingPage : BasePageModel
  {
    public FinalPricingPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By locators
    private By _byDirectLaborViewLink = By.CssSelector(".line-item-title .clickable-text.view-button");
    private By _byBreakdownFactoringViewLink = By.CssSelector(".line-item-title .clickable-text.view-button");
    private By _byIndirectLaborViewLink = By.CssSelector(".line-item-title .clickable-text.view-button");
    private By _bySubContractorsViewLink = By.CssSelector(".final-pricing-title .clickable-text.view-button");
    #endregion By locators

    #region methods 
    public void ClickDirectLaborViewLink() => ActionsHelper.Click(_byDirectLaborViewLink,1);
    public void ClickBreakdownFactoringViewLink() => ActionsHelper.Click(_byBreakdownFactoringViewLink, 2);
    public void ClickIndirectLaborViewLink() => ActionsHelper.Click(_byIndirectLaborViewLink, 3);
    public void ClickSubContractorsViewLink() => ActionsHelper.Click(_bySubContractorsViewLink, 2);
    #endregion methods
  }
}
