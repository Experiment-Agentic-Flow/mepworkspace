using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.Closeout
{
  public class CloseoutPage : BasePageModel
  {
    private By _byAddRentalEquipmentButton = By.Id("btnAddEquipment");
    private By _byInputTextBox = By.CssSelector("[class='dx-texteditor-input']");
    private By _byEquipment = By.CssSelector("[data-test-field='equipment']");
    private By _byQuantity = By.CssSelector("[data-test-field='quantity']");
    private By _byRentalLength = By.CssSelector("[data-test-field='rentalLength']");
    private By _byRentalRate = By.CssSelector("[data-test-field='rentalRate']");
    private By _byTax = By.CssSelector("[data-test-field='tax']");
    private By _byOverhead = By.CssSelector("[data-test-field='overhead']");
    private By _byMarkup = By.CssSelector("[data-test-field='markup']");
    private By _byAdjustedTotal = By.CssSelector("[data-test-field='adjustedTotal']");
    private By _byInitialEquipmentCost = By.CssSelector("div[class='closeout-footer-equipcost'] div[class='closeout-footer-value']");
    private By _byTotalCost = By.CssSelector("div[class='closeout-footer-totalcost'] div[class='closeout-footer-value']");
    private By _byProjectTotal = By.CssSelector("[class ='total-value']");
    private By _byDownloadEstimateButton = By.Id("exportButton");
    private By _byDeleteEquipmentButton = By.Id("deleteEquipmentImage");
    private By _byRentalEquipmentviewLink = By.CssSelector(".final-pricing-title .clickable-text.view-button");
    private By _byRateTypeCombox= By.CssSelector(".dx-dropdowneditor-icon");
    private By _byRateType = By.CssSelector("[data-test-field='rateType']");
    private By _bySelctRateFromList = By.CssSelector("[class=\"dx-item-content dx-list-item-content\"]");


    public CloseoutPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }
    public void ClickAddRentalEquipmentButton()
    {
      ActionsHelper.Click(_byAddRentalEquipmentButton);
    }
    public void EnterEquipmentName(string equipmentName)
    {
      ActionsHelper.Click(_byEquipment);
      ActionsHelper.SendKeys(_byInputTextBox, equipmentName);
    }
    public void EnterQuantity(string quantity)
    {
      ActionsHelper.Click(_byQuantity);
      ActionsHelper.SendKeys(_byInputTextBox, quantity);
    }
    public void EnterRentalLength(string rentalLength)
    {
      ActionsHelper.Click(_byRentalLength);
      ActionsHelper.SendKeys(_byInputTextBox, rentalLength);
    }
    public void EnterRentalRate(string rentalRate)
    {
      ActionsHelper.Click(_byRentalRate);
      ActionsHelper.SendKeys(_byInputTextBox, rentalRate);
    }
    public void EnterTax(string tax)
    {
      ActionsHelper.Click(_byTax);
      ActionsHelper.SendKeys(_byInputTextBox, tax);
    }
    public void EnterOverhead(string overhead)
    {
      ActionsHelper.Click(_byOverhead);
      ActionsHelper.SendKeys(_byInputTextBox, overhead);
    }
    public void EnterMarkup(string markup)
    {
      ActionsHelper.Click(_byMarkup);
      ActionsHelper.SendKeys(_byInputTextBox, markup);
    }
    public void ClickTotal()
    {
      ActionsHelper.Click(_byAdjustedTotal);
    }
    public void DeleteEquipmentRow()
    {
      ActionsHelper.Click(_byDeleteEquipmentButton);
    }
    public void ClickViewlinkinRentalEquipment(int index)
    {
      ActionsHelper.Click(_byRentalEquipmentviewLink,index);
    }

    public string ReturnInitialCostInFooter() => ActionsHelper.ReturnText(_byInitialEquipmentCost);
    public string  ReturnTotalCostInFooter() => ActionsHelper.ReturnText(_byTotalCost);
    public string ReturnProjectTotal(int index) => ActionsHelper.ReturnText(_byProjectTotal,index);
    public bool IsDownloadEstimateButtonVisible() => ActionsHelper.IsElementVisible(_byDownloadEstimateButton);
    public int ReturnNoOfRowsInGrid() => ActionsHelper.ReturnCount(_byEquipment, Times.TEN_SECONDS);
    public bool IsAddRentalEquipmentButtonVisible() => ActionsHelper.IsElementVisible(_byAddRentalEquipmentButton);
    public void ClickRateType() => ActionsHelper.Click(_byRateType);
    public void ClickRateDropdownByIndex(int index) => ActionsHelper.Click(_byRateTypeCombox, index);
    public void SelectOptionFromDropdown(string ratetype) => ActionsHelper.ClickOnEqualText(_bySelctRateFromList, ratetype);














  }
}
