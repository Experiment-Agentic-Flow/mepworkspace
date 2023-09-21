using MEP.automation.core;
using OpenQA.Selenium;

namespace sxui_e2e.Pages
{
  public class QuotesOrdersPage : BasePageModel
  {
    public QuotesOrdersPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region By Locators

    private By _byActionHeader = By.CssSelector("[data-test-field='actionHeader']");
    private By _byContractorHeader = By.CssSelector("[data-test-field='contractorHeader']");
    private By _byDistributorBranchHeader = By.CssSelector("[data-test-field='distributorBranchHeader']");
    private By _byLineCountHeader = By.CssSelector("[data-test-field='lineCountHeader']");
    private By _byNeedByDateHeader = By.CssSelector("[data-test-field='needByDateHeader']");
    private By _byQuotesOrdersPageHeader = By.Id("quotesAndOrdersHeaderTitle");
    private By _byRequestIDHeader = By.CssSelector("[data-test-field='requestIdHeader']");
    private By _byRequestTypeHeader = By.CssSelector("[data-test-field='requestTypeHeader']");
    private By _byShipToHeader = By.CssSelector("[data-test-field='shipToHeader']");
    private By _byStatusHeader = By.CssSelector("[data-test-field='statusHeader']");
    private By _bySubmittedByHeader = By.CssSelector("[data-test-field='submittedByHeader']");
    private By _bySubmittedOnHeader = By.CssSelector("[data-test-field='submittedOnHeader']");
    private By _byTotalCostHeader = By.CssSelector("[data-test-field='totalCostHeader']");

    #endregion By Locators

    #region Methods

    public string ReturnActionHeader() => ActionsHelper.ReturnText(_byActionHeader);

    public string ReturnContractorHeader() => ActionsHelper.ReturnText(_byContractorHeader);

    public string ReturnDistributorBranchHeader() => ActionsHelper.ReturnText(_byDistributorBranchHeader);

    public string ReturnLineCountHeader() => ActionsHelper.ReturnText(_byLineCountHeader);

    public string ReturnNeedByDateHeader() => ActionsHelper.ReturnText(_byNeedByDateHeader);

    public string ReturnQuotesOrdersPageHeader() => ActionsHelper.ReturnText(_byQuotesOrdersPageHeader);

    public string ReturnRequestIDHeader() => ActionsHelper.ReturnText(_byRequestIDHeader);

    public string ReturnRequestTypeHeader() => ActionsHelper.ReturnText(_byRequestTypeHeader);

    public string ReturnShipToHeader() => ActionsHelper.ReturnText(_byShipToHeader);

    public string ReturnStatusHeader() => ActionsHelper.ReturnText(_byStatusHeader);

    public string ReturnSubmittedByHeader() => ActionsHelper.ReturnText(_bySubmittedByHeader);

    public string ReturnSubmittedOnHeader() => ActionsHelper.ReturnText(_bySubmittedOnHeader);

    public string ReturnTotalCostHeader() => ActionsHelper.ReturnText(_byTotalCostHeader);

    #endregion Methods
  }
}
