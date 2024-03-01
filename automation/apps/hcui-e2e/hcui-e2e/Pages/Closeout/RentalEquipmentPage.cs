using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.Closeout
{
  public class RentalEquipmentPage : BasePageModel
  {
    private By _byAddRentalEquipmentButton = By.Id("btnAddEquipment");
    private By _byDeleteEquipmentButton = By.Id("deleteEquipmentImage");
    private By _byDownloadEstimateButton = By.Id("exportButton");
    private By _byDescription = By.CssSelector("[data-test-field='equipment']");
    private By _byInitialEquipmentCost = By.CssSelector("div[class='closeout-footer-equipcost'] div[class='closeout-footer-value']");
    private By _byInputTextBox = By.CssSelector("[class='dx-texteditor-input']");
    private By _byMarkup = By.CssSelector("[data-test-field='markup']");
    private By _byOverhead = By.CssSelector("[data-test-field='overhead']");
    private By _byProjectTotal = By.CssSelector("[class ='total-value']");
    private By _byQuantity = By.CssSelector("[data-test-field='quantity']");
    private By _byRateType = By.CssSelector("[data-test-field='rateType']");
    private By _byRateTypeCombox = By.CssSelector(".dx-dropdowneditor-icon");
    private By _byRentalEquipmentviewLink = By.CssSelector(".final-pricing-title .clickable-text.view-button");
    private By _byDuration = By.CssSelector("[data-test-field='rentalLength']");
    private By _byRate = By.CssSelector("[data-test-field='rentalRate']");
    private By _bySelctRateFromList = By.CssSelector("[class=\"dx-item-content dx-list-item-content\"]");
    private By _byTax = By.CssSelector("[data-test-field='tax']");
    private By _byTotalCost = By.CssSelector("div[class='closeout-footer-totalcost'] div[class='closeout-footer-value']");

    public RentalEquipmentPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    public void ClickAddRentalEquipmentButton() => ActionsHelper.Click(_byAddRentalEquipmentButton);

    public void ClickRateDropdownByIndex() => ActionsHelper.Click(_byRateTypeCombox);

    public void ClickRateType() => ActionsHelper.Click(_byRateType);

    public void ClickViewlinkinRentalEquipment(int index) => ActionsHelper.Click(_byRentalEquipmentviewLink,index);

    public void DeleteEquipmentRow(int index) => ActionsHelper.Click(_byDeleteEquipmentButton,index);

    public void EditDescription(string editDescription)
    {
      ActionsHelper.Click(_byDescription);
      ActionsHelper.SendKeys(_byInputTextBox, editDescription);
    }

    public void EnterDescription(string description) => ActionsHelper.SendKeys(_byInputTextBox, description);
   
    public void EnterMarkup(string markup)
    {
      WaitHelper.WaitUntilElementIsVisible(_byMarkup);
      ActionsHelper.Click(_byMarkup);
      ActionsHelper.SendKeys(_byInputTextBox, markup + Keys.Enter);
    }

    public void EnterOverhead(string overhead)
    {
      WaitHelper.WaitUntilElementIsVisible(_byOverhead);
      ActionsHelper.Click(_byOverhead);
      ActionsHelper.SendKeys(_byInputTextBox, overhead);
    }

    public void EnterQuantity(string quantity)
    {
      WaitHelper.WaitUntilElementIsVisible(_byQuantity);
      ActionsHelper.Click(_byQuantity);
      ActionsHelper.SendKeys(_byInputTextBox, quantity);
    }

    public void EnterDuration(string duration)
    {
      WaitHelper.WaitUntilElementIsVisible(_byDuration);
      ActionsHelper.Click(_byDuration);
      ActionsHelper.SendKeys(_byInputTextBox, duration);
    }

    public void EnterRate(string rate)
    {
      WaitHelper.WaitUntilElementIsVisible(_byRate);
      ActionsHelper.Click(_byRate);
      ActionsHelper.SendKeys(_byInputTextBox, rate);
    }

    public void EnterTax(string tax)
    {
      WaitHelper.WaitUntilElementIsVisible(_byTax);
      ActionsHelper.Click(_byTax);
      ActionsHelper.SendKeys(_byInputTextBox, tax);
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
      ActionsHelper.SendKeys(_byInputTextBox,ratetype + Keys.Enter);
    }
  }
}
