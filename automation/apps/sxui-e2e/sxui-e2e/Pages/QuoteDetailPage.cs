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
  private By _byCreateQuoteButton = By.Id("bomOpenQuotePage");
  private By _byOrderDetailsHeader = By.Id("orderDetailsHeader");
  private By _byProjectName = By.Id("projectName");
  // private By _byQuoteRow = By.CssSelector("dx-row dx-data-row dx-column-lines");
  private By _byQuoteRow = By.ClassName("component-name-cell");
  private By _saveButton = By.Id("saveButton");

  #endregion

  #region Methods

  public void ClickCreateQuoteButton() => ActionsHelper.Click(_byCreateQuoteButton);
  public string ReturnBOMName() => ActionsHelper.ReturnText(_byBOMName);
  public int ReturnQuoteCount() => ActionsHelper.ReturnCount(_byQuoteRow, Times.FIVE_SECONDS);
  public string ReturnOrderDetailsHeader() => ActionsHelper.ReturnText(_byOrderDetailsHeader);
  public string ReturnProjectName() => ActionsHelper.ReturnText(_byProjectName);
  public void WaitUntilCreateQuoteButtonClickable() => WaitHelper.WaitUntilElementIsClickable(_byCreateQuoteButton);
  public void WaitUntilSaveButtonClickable() => WaitHelper.WaitUntilElementIsClickable(_saveButton);

  #endregion
}
