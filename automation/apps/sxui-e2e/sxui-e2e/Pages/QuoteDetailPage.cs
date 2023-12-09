using MEP.automation.core;
using OpenQA.Selenium;
using sxui_e2e.TestData.QuotesData;
using Xunit;

namespace sxui_e2e.Pages;

public class QuoteDetailPage : BasePageModel
{
  public QuoteDetailPage(WebDriverManager webDriverManager) : base(webDriverManager)
  {
  }

  #region Locators

  private By _byBOMName = By.Id("bomName");
  private By _byCostCode = By.CssSelector("[data-test-header='costCode']");
  private By _byCreateQuoteButton = By.Id("bomOpenQuotePage");
  private By _byDescription = By.CssSelector("[data-test-header='componentName']");
  private By _byOrderDetailsHeader = By.Id("orderDetailsHeader");
  private By _byOrderItemsTitle = By.Id("order-items-title");
  private By _byPrice = By.CssSelector("[data-test-header='requestPricing.totalPrice']");
  private By _byProjectName = By.Id("projectName");
  private By _byQuantity = By.CssSelector("[data-test-header='requestPricing.quantity']");
  private By _byQuoteRow = By.ClassName("component-name-cell");
  private By _bySaveButton = By.Id("saveButton");
  private By _bySize = By.CssSelector("[data-test-header='size']");
  public By _byTotalQuantityHeader = By.Id("orderTotalQuantity");

  #endregion

  #region Methods

  public void ClickCreateQuoteButton() => ActionsHelper.Click(_byCreateQuoteButton);
  public void WaitUntilCreateQuoteButtonClickable() => WaitHelper.WaitUntilElementIsClickable(_byCreateQuoteButton);
  public void WaitUntilSaveButtonClickable() => WaitHelper.WaitUntilElementIsClickable(_bySaveButton);

  #endregion

  public void AssertQuoteDetailPage(QuotesFields quotesFields)
  {
    Assert.Equal(quotesFields.BOMName, ActionsHelper.ReturnText(_byBOMName));
    Assert.Equal(quotesFields.OrderDetailsHeader, ActionsHelper.ReturnText(_byOrderDetailsHeader));
    Assert.Equal(quotesFields.ProjectName, ActionsHelper.ReturnText(_byProjectName));
    Assert.Equal(quotesFields.OrderItemsTitle, ActionsHelper.ReturnText(_byOrderItemsTitle));
    Assert.Equal(quotesFields.DescriptionHeader, ActionsHelper.ReturnText(_byDescription));
    Assert.Equal(quotesFields.SizeHeader, ActionsHelper.ReturnText(_bySize));
    Assert.Equal(quotesFields.CostCodeHeader, ActionsHelper.ReturnText(_byCostCode));
    Assert.Equal(quotesFields.PriceHeader, ActionsHelper.ReturnText(_byPrice));
    Assert.Equal(quotesFields.QuantityHeader, ActionsHelper.ReturnText(_byQuantity));
    // Assert.Equal(quotesFields.TotalQuantityHeader, ActionsHelper.ReturnText(_quoteDetailPage._byTotalQuantityHeader));

    Assert.Equal("9", ActionsHelper.ReturnCount(_byQuoteRow).ToString());
  }

}
