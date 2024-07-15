using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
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
    private By _TotalafterAdjustment = By.CssSelector(".final-pricing-total > p");
    private By _bySubTotal = By.CssSelector(".final-pricing-subtotal > p");
    private By _byTotalCost = By.CssSelector(".line-item-total > p");
    private By _byTaxTxtbox = By.CssSelector("#tax .dx-texteditor-input");
    private By _byOverheadTxtbox = By.CssSelector("#overhead .dx-texteditor-input");
    private By _byMarkupTxtbox = By.CssSelector("#markup .dx-texteditor-input");
    private By _byDownloadEstimateButton = By.Id("exportButton");

    #endregion By locators

    #region methods

    public void ClickDirectLaborViewLink() => ActionsHelper.Click(_byDirectLaborViewLink, 1);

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
      List<string> TotalGeneralExpense = ActionsHelper.ReturnTextFromWebElementsCollection(_TotalafterAdjustment);
      return TotalGeneralExpense[3];
    }

    public string ReturnTotalRentalEquipmentAfterAdjustment()
    {
      List<string> TotalRentalEquipment = ActionsHelper.ReturnTextFromWebElementsCollection(_TotalafterAdjustment);
      return TotalRentalEquipment[2];
    }

    public string ReturnTotalSubcontractorsAfterAdjustment()
    {
      List<string> TotalSubcontractors = ActionsHelper.ReturnTextFromWebElementsCollection(_TotalafterAdjustment);
      return TotalSubcontractors[4];
    }

    public bool IsDownloadEstimateButtonVisible() => ActionsHelper.IsElementVisible(_byDownloadEstimateButton);

    public bool IsDownloadEstimateButtonEnabled() => ActionsHelper.IsElementEnabled(_byDownloadEstimateButton, Times.FIVE_SECONDS);

    public string ReturnSubTotalForMaterial()
    {
      List<string> SubTotalMaterial = ActionsHelper.ReturnTextFromWebElementsCollection(_bySubTotal);
      return SubTotalMaterial[0];
    }

    public string ReturnSubTotalForLabor()
    {
      List<string> SubTotalLabor = ActionsHelper.ReturnTextFromWebElementsCollection(_bySubTotal);
      return SubTotalLabor[1];
    }

    public string ReturnTotalForMaterial()
    {
      List<string> TotalMaterial = ActionsHelper.ReturnTextFromWebElementsCollection(_TotalafterAdjustment);
      return TotalMaterial[0];
    }

    public string ReturnTotalForLabor()
    {
      List<string> TotalLabor = ActionsHelper.ReturnTextFromWebElementsCollection(_TotalafterAdjustment);
      return TotalLabor[1];
    }

    public string ReturnTotalCostForPricedItems()
    {
      List<string> TotalCostPricedItems = ActionsHelper.ReturnTextFromWebElementsCollection(_byTotalCost);
      return TotalCostPricedItems[0];
    }

    public string ReturnTotalCostForDirectLabor()
    {
      List<string> TotalCostDirectLabor = ActionsHelper.ReturnTextFromWebElementsCollection(_byTotalCost);
      return TotalCostDirectLabor[1];
    }

    public string ReturnTotalCostForBreakdownFactoring()
    {
      List<string> TotalCostBreakdownFactoring = ActionsHelper.ReturnTextFromWebElementsCollection(_byTotalCost);
      return TotalCostBreakdownFactoring[2];
    }

    public string ReturnTotalCostForInDirectLabor()
    {
      List<string> TotalCostInDirectLabor = ActionsHelper.ReturnTextFromWebElementsCollection(_byTotalCost);
      return TotalCostInDirectLabor[3];
    }

    public void EnterTax(string tax, int index)
    {
      ActionsHelper.IsElementVisible(_byTaxTxtbox, index);
      ActionsHelper.Click(_byTaxTxtbox, index);
      WaitHelper.PowerNap("large");
      ActionsHelper.SendKeys(_byTaxTxtbox, tax + Keys.Tab, index);
      WaitHelper.PowerNap("large");
    }

    public void EnterOverhead(string overhead, int index)
    {
      ActionsHelper.IsElementVisible(_byOverheadTxtbox, index);
      ActionsHelper.Click(_byOverheadTxtbox, index);
      WaitHelper.PowerNap("large");
      ActionsHelper.SendKeys(_byOverheadTxtbox, overhead + Keys.Tab, index);
      WaitHelper.PowerNap("large");
    }

    public void EnterMarkup(string markup, int index)
    {
      ActionsHelper.IsElementVisible(_byMarkupTxtbox, index);
      ActionsHelper.Click(_byMarkupTxtbox, index);
      WaitHelper.PowerNap("large");
      ActionsHelper.SendKeys(_byMarkupTxtbox, markup + Keys.Enter, index);
      WaitHelper.PowerNap("large");
    }

    #endregion methods
  }
}
