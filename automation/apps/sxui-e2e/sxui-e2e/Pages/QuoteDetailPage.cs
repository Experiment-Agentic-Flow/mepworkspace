using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace sxui_e2e.Pages;

public class QuoteDetailPage : BasePageModel
{
  public QuoteDetailPage(WebDriverManager webDriverManager) : base(webDriverManager)
  {
  }

  #region Locators

  private By _byBOMName = By.Id("bomName");
  public By _byCostCode = By.CssSelector("[data-test-header='costCode']");
  private By _byCreateQuoteButton = By.Id("bomOpenQuotePage");
  public By _byDescription = By.CssSelector("[data-test-header='componentName']");
  private By _byOrderDetailsHeader = By.Id("orderDetailsHeader");
  public By _byOrderItemsTitle = By.Id("order-items-title");
  public By _byPrice = By.CssSelector("[data-test-header='requestPricing.totalPrice']");
  private By _byProjectName = By.Id("projectName");
  public By _byQuantity = By.CssSelector("[data-test-header='requestPricing.quantity']");
  private By _byQuoteRow = By.ClassName("component-name-cell");
  private By _bySaveButton = By.Id("saveButton");
  public By _bySize = By.CssSelector("[data-test-header='size']");
  public By _byTotalQuantityHeader = By.Id("orderTotalQuantity");

  #endregion

  #region Methods

  public void ClickCreateQuoteButton() => ActionsHelper.Click(_byCreateQuoteButton);
  public string ReturnBOMName() => ActionsHelper.ReturnText(_byBOMName);
  public int ReturnQuoteCount() => ActionsHelper.ReturnCount(_byQuoteRow, Times.FIVE_SECONDS);
  public string ReturnOrderDetailsHeader() => ActionsHelper.ReturnText(_byOrderDetailsHeader);
  public string ReturnProjectName() => ActionsHelper.ReturnText(_byProjectName);
  public void WaitUntilCreateQuoteButtonClickable() => WaitHelper.WaitUntilElementIsClickable(_byCreateQuoteButton);
  public void WaitUntilSaveButtonClickable() => WaitHelper.WaitUntilElementIsClickable(_bySaveButton);

  #endregion
}
