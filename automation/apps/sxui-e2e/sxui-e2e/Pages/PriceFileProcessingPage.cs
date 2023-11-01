using MEP.automation.core;
using OpenQA.Selenium;

namespace sxui_e2e.Pages
{
  public class PriceFileProcessingPage : BasePageModel
  {
    public PriceFileProcessingPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region By Locators

    private By _byActionHeader = By.CssSelector("[data-test-field='actionHeader']");
    private By _byBranchHeader = By.CssSelector("[data-test-field='distributorBranchHeader']");
    private By _byFileNameHeader = By.CssSelector("[data-test-field='fileNameHeader']");
    private By _byPriceFileProcessingPageHeader = By.Id("priceFileProcessingHeaderTitle");
    private By _byProcessedItemsHeader = By.CssSelector("[data-test-field='processedItemsHeader']");
    private By _byProcessedOnHeader = By.CssSelector("[data-test-field='processedOnHeader']");
    private By _bySourceHeader = By.CssSelector("[data-test-field='sourceHeader']");
    private By _byStatusHeader = By.CssSelector("[data-test-field='statusHeader']");
    private By _byTotalItemsHeader = By.CssSelector("[data-test-field='totalItemsHeader']");

    #endregion By Locators

    #region Methods

    public string ReturnActionHeader() => ActionsHelper.ReturnText(_byActionHeader);

    public string ReturnBranchHeader() => ActionsHelper.ReturnText(_byBranchHeader);

    public string ReturnFileNameHeader() => ActionsHelper.ReturnText(_byFileNameHeader);

    public string ReturnPriceFileProcessingPageHeader() => ActionsHelper.ReturnText(_byPriceFileProcessingPageHeader);

    public string ReturnProcessedItemsHeader() => ActionsHelper.ReturnText(_byProcessedItemsHeader);

    public string ReturnProcessedOnHeader() => ActionsHelper.ReturnText(_byProcessedOnHeader);

    public string ReturnSourceHeader() => ActionsHelper.ReturnText(_bySourceHeader);

    public string ReturnStatusHeader() => ActionsHelper.ReturnText(_byStatusHeader);

    public string ReturnTotalItemsHeader() => ActionsHelper.ReturnText(_byTotalItemsHeader);

    #endregion Methods
  }
}
