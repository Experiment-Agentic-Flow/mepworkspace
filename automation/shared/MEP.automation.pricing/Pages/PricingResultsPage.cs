using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace MEP.automation.pricing.Pages
{
  public class PricingResultsPage : BasePageModel
  {
    public PricingResultsPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region By Locators

    private By _byAcceptedPrice = By.CssSelector("[data-test-field='acceptedPrice']");
    private By _byAcceptedPriceColumnHeader = By.CssSelector("[data-test-header='acceptedPrice']");
    private By _byAlternateItemIcon = By.CssSelector("img[src='assets/shared/images/alternate-item.svg']");
    private By _byApplySelectionsButton = By.Id("btnApplySelections");
    private By _byBudgetColumnHeader = By.CssSelector("[data-test-header='budget']");
    private By _byDistributorNotParticipating = By.CssSelector(".dx-datagrid-table > tbody > tr:nth-child(5) > td:nth-child(7) div img");
    private By _byInStock = By.CssSelector(".dx-datagrid-table > tbody > tr:nth-child(6) > td:nth-child(7) div img");
    private By _byItemDescription = By.CssSelector("[data-test-field='itemDescription']");
    private By _byItemDescriptionColumnHeader = By.CssSelector("[data-test-header='itemDescription']");
    private By _byItemDescriptionSearch = By.CssSelector(".dx-texteditor-input");
    private By _byItemQuantity = By.CssSelector("[data-test-field='quantity']");
    private By _byLowestPriceDist1 = By.CssSelector("[data-test-field='SX - Test Distributor - Manual ($)']");
    private By _byLowestPriceIcon = By.CssSelector("img[src='assets/shared/images/lowest-price.svg']");
    private By _byNotInStock = By.CssSelector(".dx-datagrid-table > tbody > tr:nth-child(7) > td:nth-child(7) div img");
    private By _byPageHeader = By.Id("priceResultsTitle");
    private By _byPriceUnitColumnHeader = By.CssSelector("[data-test-header='uom']");
    private By _byQuantityColumnHeader = By.CssSelector("[data-test-header='quantity']");
    private By _bySelectedCount = By.Id("selectedPriceCount");
    private By _bySelectLowestPriceButton = By.Id("selectLowestPriceButton");
    private By _bySizeColumnHeader = By.CssSelector("[data-test-header='size']");
    private By _byStatusContainer = By.Id("statusContainer");
    private By _byTotalAcceptedPrice = By.Id("acceptedPrice");
    private By _byTotalBudget = By.Id("budget");

    #endregion By Locators

    #region Methods

    public void ClickApplySelectionsButton() => ActionsHelper.Click(_byApplySelectionsButton);

    public void ClickItemDescriptionSearch() => ActionsHelper.Click(_byItemDescriptionSearch);

    public void ClickSelectLowestPriceButton() => ActionsHelper.Click(_bySelectLowestPriceButton);

    public string ReturnAcceptedPrice() => ActionsHelper.ReturnText(_byAcceptedPrice);

    public string ReturnAcceptedPriceColumnHeader() => ActionsHelper.ReturnText(_byAcceptedPriceColumnHeader);

    public string ReturnBudgetColumnHeader() => ActionsHelper.ReturnText(_byBudgetColumnHeader);

    public string ReturnDescriptionColumnHeader() => ActionsHelper.ReturnText(_byItemDescriptionColumnHeader);

    public string ReturnDistributorNotParticipatingImage() => ActionsHelper.ReturnAttributeValue(_byDistributorNotParticipating, "src");

    public string ReturnInStockImage() => ActionsHelper.ReturnAttributeValue(_byInStock, "src");

    public string ReturnItemDescription(int index) => ActionsHelper.ReturnText(_byItemDescription, index: index);

    public string ReturnLowestPriceDist1() => ActionsHelper.ReturnText(_byLowestPriceDist1);
    public string ReturnAlternateItemImage() => ActionsHelper.ReturnAttributeValue(_byAlternateItemIcon, "src");  // ReturnAlternateItemImage
    public string ReturnLowestPriceImage() => ActionsHelper.ReturnAttributeValue(_byLowestPriceIcon, "src");  // ReturnAlternateItemImage
    public string ReturnNotInStockImage() => ActionsHelper.ReturnAttributeValue(_byNotInStock, "src");

    public string ReturnPageHeader() => ActionsHelper.ReturnText(_byPageHeader);

    public string ReturnPriceUnitColumnHeader() => ActionsHelper.ReturnText(_byPriceUnitColumnHeader);

    public string ReturnQuantity() => ActionsHelper.ReturnText(_byItemQuantity);

    public string ReturnQuantityColumnHeader() => ActionsHelper.ReturnText(_byQuantityColumnHeader);

    public string ReturnSelectedCount() => ActionsHelper.ReturnText(_bySelectedCount);

    public string ReturnSizeColumnHeader() => ActionsHelper.ReturnText(_bySizeColumnHeader);

    public string ReturnTotalAcceptedPrice() => ActionsHelper.ReturnText(_byTotalAcceptedPrice);

    public string ReturnTotalBudget() => ActionsHelper.ReturnText(_byTotalBudget);

    public void WaitUntilAlternateItemIconVisible() => WaitHelper.WaitUntilElementIsVisible(_byAlternateItemIcon);
    public void WaitUntilItemDescriptionVisible() => WaitHelper.WaitUntilElementIsVisible(_byItemDescription);

    public void WaitUntilLowestPriceIconVisible() => WaitHelper.WaitUntilElementIsVisible(_byLowestPriceIcon);

    public void WaitUntilLowestPriceVisible(string value) => WaitHelper.WaitUntilElementIsVisible(By.CssSelector("[data-test-field='" + value + "']"));

    public void WaitUntilStatusContainerInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byStatusContainer, 80000);

    public void WaitUntilStatusContainerVisible()
    {
      try
      {
        WaitHelper.WaitUntilElementIsVisible(_byStatusContainer, Times.FIVE_SECONDS);
      }
      catch (System.Exception)
      {
        // do nothing because it does not matter it cannot find the status container
        // only that it waits just in case it does appear
      }
    }

    #endregion Methods
  }
}
