using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using System.Collections.Generic;

namespace hcui_e2e.Pages.Closeout
{
  public class FinalPricingPage : BasePageModel
  {
    private Spinners _spinner;

    public FinalPricingPage(Spinners spinner, WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _spinner = spinner;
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
    private By _byTaxInFooterTextbox = By.CssSelector("#footerTax .dx-texteditor-input");
    private By _byOverheadInFooterTextbox = By.CssSelector("#footerOverhead .dx-texteditor-input");
    private By _byMarkupInFooterTextbox = By.CssSelector("#footerMarkup .dx-texteditor-input");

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
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public bool IsTaxFieldInteractable()
    {
      return ActionsHelper.IsElementDisplayed(_byTaxTxtbox) && ActionsHelper.IsElementEnabled(_byTaxTxtbox);
    }

    public bool IsOverheadFieldInteractable()
    {
      return ActionsHelper.IsElementDisplayed(_byTaxTxtbox) && ActionsHelper.IsElementEnabled(_byOverheadTxtbox);
    }

    public bool IsMarkupFieldInteractable()
    {
      return ActionsHelper.IsElementDisplayed(_byTaxTxtbox) && ActionsHelper.IsElementEnabled(_byMarkupTxtbox);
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
      ActionsHelper.SendKeys(_byTaxTxtbox, tax + Keys.Tab, index);
      WaitHelper.PowerNap("large");
    }

    public void EnterOverhead(string overhead, int index)
    {
      ActionsHelper.IsElementVisible(_byOverheadTxtbox, index);
      ActionsHelper.Click(_byOverheadTxtbox, index);
      ActionsHelper.SendKeys(_byOverheadTxtbox, overhead + Keys.Tab, index);
      WaitHelper.PowerNap("large");
    }

    public void EnterMarkup(string markup, int index)
    {
      ActionsHelper.IsElementVisible(_byMarkupTxtbox, index);
      ActionsHelper.Click(_byMarkupTxtbox, index);
      ActionsHelper.SendKeys(_byMarkupTxtbox, markup + Keys.Tab, index);
      WaitHelper.PowerNap("large");
    }

    public void EnterTaxInFooter(string tax)
    {
      ActionsHelper.IsElementVisible(_byTaxInFooterTextbox);
      ActionsHelper.Click(_byTaxInFooterTextbox);
      WaitHelper.PowerNap("large");
      ActionsHelper.SendKeys(_byTaxInFooterTextbox, tax + Keys.Tab);
      WaitHelper.PowerNap("large");
    }

    public void EnterOverheadInFooter(string overhead)
    {
      ActionsHelper.IsElementVisible(_byOverheadInFooterTextbox);
      ActionsHelper.Click(_byOverheadInFooterTextbox);
      WaitHelper.PowerNap("large");
      ActionsHelper.SendKeys(_byOverheadInFooterTextbox, overhead + Keys.Tab);
      WaitHelper.PowerNap("large");
    }

    public void EnterMarkupInFooter(string markup)
    {
      ActionsHelper.IsElementVisible(_byMarkupInFooterTextbox);
      ActionsHelper.Click(_byMarkupInFooterTextbox);
      WaitHelper.PowerNap("large");
      ActionsHelper.SendKeys(_byMarkupInFooterTextbox, markup + Keys.Enter);
      WaitHelper.PowerNap("large");
    }

    public string ReturnTaxForMaterial()
    {
      List<string> MaterialTax = ActionsHelper.ReturnAttributeValueFromACollectionOfWebElements(_byTaxTxtbox, "aria-valuenow");
      return MaterialTax[0];
    }

    public string ReturnOverheadForMaterial()
    {
      List<string> MaterialOverhead = ActionsHelper.ReturnAttributeValueFromACollectionOfWebElements(_byOverheadTxtbox, "aria-valuenow");
      return MaterialOverhead[0];
    }

    public string ReturnMarkupForMaterial()
    {
      List<string> MaterialMarkup = ActionsHelper.ReturnAttributeValueFromACollectionOfWebElements(_byMarkupTxtbox, "aria-valuenow");
      return MaterialMarkup[0];
    }

    public string ReturnTaxForLabor()
    {
      List<string> LaborTax = ActionsHelper.ReturnAttributeValueFromACollectionOfWebElements(_byTaxTxtbox, "aria-valuenow");
      return LaborTax[1];
    }

    public string ReturnOverheadForLabor()
    {
      List<string> LaborOverhead = ActionsHelper.ReturnAttributeValueFromACollectionOfWebElements(_byOverheadTxtbox, "aria-valuenow");
      return LaborOverhead[1];
    }

    public string ReturnMarkupForLabor()
    {
      List<string> LaborMarkup = ActionsHelper.ReturnAttributeValueFromACollectionOfWebElements(_byMarkupTxtbox, "aria-valuenow");
      return LaborMarkup[1];
    }

    public string ReturnTaxInFooter()
    {
      string FooterTax = ActionsHelper.ReturnAttributeValue(_byTaxInFooterTextbox, "aria-valuenow");
      return FooterTax;
    }

    public string ReturnOverheadInFooter()
    {
      string FooterOverhead = ActionsHelper.ReturnAttributeValue(_byOverheadInFooterTextbox, "aria-valuenow");
      return FooterOverhead;
    }

    public string ReturnMarkupInFooter()
    {
      string FooterMarkup = ActionsHelper.ReturnAttributeValue(_byMarkupInFooterTextbox, "aria-valuenow");
      return FooterMarkup;
    }

    #endregion methods
  }
}
