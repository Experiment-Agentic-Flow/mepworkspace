using MEP.automation.core;
using OpenQA.Selenium;

namespace sxui_e2e.Pages
{
  public class JobAnalysisPage : BasePageModel
  {
    public JobAnalysisPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region By Locators

    private By _byAltHeader = By.CssSelector("[data-test-field='altHeader']");
    private By _byAltOnlyHeader = By.CssSelector("[data-test-field='altOnlyHeader']");
    private By _byBranchHeader = By.CssSelector("[data-test-field='branchHeader']");
    private By _byContractorHeader = By.CssSelector("[data-test-field='contractorHeader']");
    private By _byIDHeader = By.CssSelector("[data-test-field='idHeader']");
    private By _byItemsHeader = By.CssSelector("[data-test-field='itemsHeader']");
    private By _byJobAnalysisPageHeader = By.Id("jobAnalysisHeaderTitle");
    private By _byMainItemHeader = By.CssSelector("[data-test-field='mainItemHeader']");
    private By _byNoMatchHeader = By.CssSelector("[data-test-field='noMatchHeader']");
    private By _byNoPriceHeader = By.CssSelector("[data-test-field='noPriceHeader']");
    private By _byPriceColumnHeader = By.CssSelector("[data-test-field='priceColumnHeader']");
    private By _byRequestDateHeader = By.CssSelector("[data-test-field='requestedHeader']");
    private By _byRequestedByHeader = By.CssSelector("[data-test-field='requestedByHeader']");
    private By _byRequestTypeHeader = By.CssSelector("[data-test-field='requestTypeHeader']");

    #endregion By Locators

    #region Methods

    public string ReturnAltHeader() => ActionsHelper.ReturnText(_byAltHeader);

    public string ReturnAltOnlyHeader() => ActionsHelper.ReturnText(_byAltOnlyHeader);

    public string ReturnBranchHeader() => ActionsHelper.ReturnText(_byBranchHeader);

    public string ReturnContractorHeader() => ActionsHelper.ReturnText(_byContractorHeader);

    public string ReturnIDHeader() => ActionsHelper.ReturnText(_byIDHeader);

    public string ReturnItemsHeader() => ActionsHelper.ReturnText(_byItemsHeader);

    public string ReturnJobAnalysisPageHeader() => ActionsHelper.ReturnText(_byJobAnalysisPageHeader);

    public string ReturnMainItemHeader() => ActionsHelper.ReturnText(_byMainItemHeader);

    public string ReturnNoMatchHeader() => ActionsHelper.ReturnText(_byNoMatchHeader);

    public string ReturnNoPriceHeader() => ActionsHelper.ReturnText(_byNoPriceHeader);

    public string ReturnPriceColumnHeader() => ActionsHelper.ReturnText(_byPriceColumnHeader);

    public string ReturnRequestDateHeader() => ActionsHelper.ReturnText(_byRequestDateHeader);

    public string ReturnRequestedByHeader() => ActionsHelper.ReturnText(_byRequestedByHeader);

    public string ReturnRequestTypeHeader() => ActionsHelper.ReturnText(_byRequestTypeHeader);

    #endregion Methods
  }
}
