using MEP.automation.core;
using OpenQA.Selenium;

namespace sxui_e2e.Pages
{
  public class ManageContractorsPage : BasePageModel
  {
    public ManageContractorsPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region By Locators

    private By _byActionsHeader = By.CssSelector("[data-test-field='actionsHeader']");
    private By _byBranchHeader = By.CssSelector("[data-test-field='branchHeader']");
    private By _byContractorAddressHeader = By.CssSelector("[data-test-field='companyAddressHeader']");
    private By _byContractorGroupHeader = By.CssSelector("[data-test-field='groupHeaderContractor']");
    private By _byContractorNameHeader = By.CssSelector("[data-test-field='contractorNameHeader']");
    private By _byPriceColumnHeader = By.CssSelector("[data-test-field='priceColumnHeader']");
    private By _byRelationshipGroupHeader = By.CssSelector("[data-test-field='groupHeaderRelationship']");
    private By _byStatusDateHeader = By.CssSelector("[data-test-field='statusDateHeader']");
    private By _byStatusHeader = By.CssSelector("[data-test-field='statusHeader']");
    private By _bySupplierAddressHeader = By.CssSelector("[data-test-field='addressHeader']");
    private By _bySupplierGroupHeader = By.CssSelector("[data-test-field='groupHeaderSupplier']");
    private By _byUserHeader = By.CssSelector("[data-test-field='userHeader']");

    #endregion By Locators

    #region Methods

    public string ReturnActionsHeader() => ActionsHelper.ReturnText(_byActionsHeader);

    public string ReturnBranchHeader() => ActionsHelper.ReturnText(_byBranchHeader);

    public string ReturnContractorAddressHeader() => ActionsHelper.ReturnText(_byContractorAddressHeader);

    public string ReturnContractorGroupHeader() => ActionsHelper.ReturnText(_byContractorGroupHeader);

    public string ReturnContractorNameHeader() => ActionsHelper.ReturnText(_byContractorNameHeader);

    public string ReturnPriceColumnHeader() => ActionsHelper.ReturnText(_byPriceColumnHeader);

    public string ReturnRelationshipGroupHeader() => ActionsHelper.ReturnText(_byRelationshipGroupHeader);

    public string ReturnStatusDateHeader() => ActionsHelper.ReturnText(_byStatusDateHeader);

    public string ReturnStatusHeader() => ActionsHelper.ReturnText(_byStatusHeader);

    public string ReturnSupplierAddressHeader() => ActionsHelper.ReturnText(_bySupplierAddressHeader);

    public string ReturnSupplierGroupHeader() => ActionsHelper.ReturnText(_bySupplierGroupHeader);

    public string ReturnUserHeader() => ActionsHelper.ReturnText(_byUserHeader);

    #endregion Methods
  }
}
