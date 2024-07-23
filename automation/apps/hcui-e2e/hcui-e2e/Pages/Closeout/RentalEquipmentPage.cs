using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.Closeout
{
  public class RentalEquipmentPage : BasePageModel
  {
    private By _byAddRentalEquipmentButton = By.Id("btnAddEquipment");
    private By _byDeleteEquipmentButton = By.Id("deleteEquipmentImage");
    private By _byDescription = By.CssSelector("[data-test-field='equipment']");
    private By _byDescriptionTxtbox = By.CssSelector("[aria-colindex = '1'] [class='dx-texteditor-input']");
    private By _byDownloadEstimateButton = By.Id("exportButton");
    private By _byDurationTxtbox = By.CssSelector("[aria-colindex = '3'] [class='dx-texteditor-input']");
    private By _byInitialEquipmentCost = By.CssSelector("div[class='closeout-footer-equipcost'] div[class='closeout-footer-value']");
    private By _byMarkupTxtbox = By.CssSelector("[aria-colindex = '9'] [class='dx-texteditor-input']");
    private By _byOverheadTxtbox = By.CssSelector("[aria-colindex = '8'] [class='dx-texteditor-input']");
    private By _byProjectTotal = By.CssSelector("[class ='total-value']");
    private By _byQuantityTxtbox = By.CssSelector("[aria-colindex = '2'] [class='dx-texteditor-input']");
    private By _byRateTxtbox = By.CssSelector("[aria-colindex = '5'] [class='dx-texteditor-input']");
    private By _byRateTypeCombox = By.CssSelector(".dx-dropdowneditor-icon");
    private By _byRateTypeTxtbox = By.CssSelector("[aria-colindex = '4'] [class='dx-texteditor-input']");
    private By _byRentalEquipmentviewLink = By.CssSelector(".final-pricing-title .clickable-text.view-button");
    private By _bySelctRateFromList = By.CssSelector("[class=\"dx-item-content dx-list-item-content\"]");
    private By _bySelectRowIndex = By.CssSelector("[aria-rowindex = '3'] [aria-colindex = '1']");
    private By _byTaxTxtbox = By.CssSelector("[aria-colindex = '7'] [class='dx-texteditor-input']");
    private By _byTotalCost = By.CssSelector("div[class='closeout-footer-totalcost'] div[class='closeout-footer-value']");

    public RentalEquipmentPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    public void ClickAddRentalEquipmentButton() => ActionsHelper.Click(_byAddRentalEquipmentButton);

    public void ClickRateDropdownByIndex(int index)
    {
      ActionsHelper.IsElementVisible(_byRateTypeTxtbox, index);
      ActionsHelper.Click(_byRateTypeCombox);
    }

    public void ClickViewlinkinRentalEquipment() => ActionsHelper.Click(_byRentalEquipmentviewLink);

    public void DeleteEquipmentRow(int index) => ActionsHelper.Click(_byDeleteEquipmentButton, index);

    public void EditDescription(string editDescription, int index)
    {
      ActionsHelper.Click(_bySelectRowIndex);
      ActionsHelper.IsElementVisible(_byDescriptionTxtbox, index);
      ActionsHelper.SendKeys(_byDescriptionTxtbox, editDescription + Keys.Tab);
    }

    public void EnterDescription(string description) => ActionsHelper.SendKeys(_byDescriptionTxtbox, description + Keys.Tab);

    public void EnterDuration(string duration, int index)
    {
      ActionsHelper.IsElementVisible(_byDurationTxtbox, index);
      ActionsHelper.SendKeys(_byDurationTxtbox, duration + Keys.Tab);
    }

    public void EnterMarkup(string markup, int index)
    {
      ActionsHelper.IsElementVisible(_byMarkupTxtbox, index);
      ActionsHelper.SendKeys(_byMarkupTxtbox, markup + Keys.Enter);
    }

    public void EnterOverhead(string overhead, int index)
    {
      ActionsHelper.IsElementVisible(_byOverheadTxtbox, index);
      ActionsHelper.SendKeys(_byOverheadTxtbox, overhead + Keys.Tab);
    }

    public void EnterQuantity(string quantity, int index)
    {
      ActionsHelper.IsElementVisible(_byQuantityTxtbox, index);
      ActionsHelper.SendKeys(_byQuantityTxtbox, quantity + Keys.Tab);
    }

    public void EnterRate(string rate, int index)
    {
      ActionsHelper.IsElementVisible(_byRateTxtbox, index);
      ActionsHelper.SendKeys(_byRateTxtbox, rate + Keys.Tab);
    }

    public void EnterTax(string tax, int index)
    {
      ActionsHelper.IsElementVisible(_byTaxTxtbox, index);
      ActionsHelper.SendKeys(_byTaxTxtbox, tax + Keys.Tab);
    }

    public bool IsAddRentalEquipmentButtonVisible() => ActionsHelper.IsElementVisible(_byAddRentalEquipmentButton);

    public bool IsDownloadEstimateButtonVisible() => ActionsHelper.IsElementVisible(_byDownloadEstimateButton);

    public string ReturnInitialCostInFooter() => ActionsHelper.ReturnText(_byInitialEquipmentCost);

    public int ReturnNoOfRowsInGrid() => ActionsHelper.ReturnCount(_byDescription, Times.TEN_SECONDS);

    public string ReturnProjectTotal(int index) => ActionsHelper.ReturnText(_byProjectTotal, index);

    public string ReturnTotalCostInFooter() => ActionsHelper.ReturnText(_byTotalCost);

    public void SelectOptionFromDropdown(string ratetype)
    {
      ActionsHelper.ClickOnEqualText(_bySelctRateFromList, ratetype);
      ActionsHelper.SendKeys(_byRateTypeTxtbox, ratetype + Keys.Tab);
    }
  }
}
