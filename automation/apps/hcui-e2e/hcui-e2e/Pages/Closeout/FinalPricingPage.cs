using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
using System.Collections.Generic;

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
    private By _byAdjustmentTxtbox = By.CssSelector("#adjustment .dx-texteditor-input");
    private By _TotalGeneralexpenseafterAdjustment = By.CssSelector(".final-pricing-total > p");
    #endregion By locators

    #region methods 
    public void ClickDirectLaborViewLink() => ActionsHelper.Click(_byDirectLaborViewLink,1);
    public void ClickBreakdownFactoringViewLink() => ActionsHelper.Click(_byBreakdownFactoringViewLink, 2);
    public void ClickIndirectLaborViewLink() => ActionsHelper.Click(_byIndirectLaborViewLink, 3);
    public void ClickSubContractorsViewLink() => ActionsHelper.Click(_bySubContractorsViewLink, 2);
    public void EnterAdjustment(string adjustment, int index)
    {
      ActionsHelper.IsElementVisible(_byAdjustmentTxtbox, index);
      ActionsHelper.Click(_byAdjustmentTxtbox, index);
      WaitHelper.PowerNap("large");
      ActionsHelper.SendKeys(_byAdjustmentTxtbox, adjustment + Keys.Tab, index);
      WaitHelper.PowerNap("large");
    }
    public string ReturnTotalGeneralExpenseAfterAdjustment()
    {
      List<string> TotalGeneralExpense = ActionsHelper.ReturnTextFromWebElementsCollection(_TotalGeneralexpenseafterAdjustment);
      return TotalGeneralExpense[3];
    }
    public string ReturnTotalRentalEquipmentAfterAdjustment()
    {
      List<string> TotalRentalEquipment = ActionsHelper.ReturnTextFromWebElementsCollection(_TotalGeneralexpenseafterAdjustment);
      return TotalRentalEquipment[2];
    }
    public string ReturnTotalSubcontractorsAfterAdjustment()
    {
      List<string> TotalSubcontractors = ActionsHelper.ReturnTextFromWebElementsCollection(_TotalGeneralexpenseafterAdjustment);
      return TotalSubcontractors[4];
    }
    #endregion methods
  }
}
