using MEP.automation.core;
using OpenQA.Selenium;

namespace sxui_e2e.Pages
{
  public class ProjectDetailsPage : BasePageModel
  {
    public ProjectDetailsPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region By Locators

    private By _byBomGridContainerNoData = By.CssSelector("#bomGrid span.dx-datagrid-nodata");
    private By _byButtonCreateNewBOM = By.Id("createNewBom");
    private By _byEditIcon = By.Id("editProjectDetailsButton");
    private By _byGridBomName = By.CssSelector("[data-test-field='bomName']");
    private By _byGridName = By.CssSelector("[data-test-field='name']");
    private By _byLastModified = By.CssSelector("[data-test-field='lastModifiedDate']");
    private By _byOrderGridNoDataElement = By.CssSelector("#orderGrid div.dx-empty > span");
    private By _byProjectDetailsPanel = By.Id("projectDetailsPanel");
    private By _byQuoteNumber = By.CssSelector("[data-test-field='number']");
    private By _byRequiredByDate = By.CssSelector("[data-test-field='requiredByDate']");
    private By _byShowAllBOMs = By.Id("showAllBoms");
    private By _byShowAllQuotesAndOrders = By.Id("showAllQuotesAndOrders");
    private By _bySupplier = By.CssSelector("[data-test-field='supplier']");
    private By _byTotalBomsCount = By.Id("totalBoms");
    private By _byTotalOrdersCount = By.Id("totalOrders");
    private By _byTotalCost = By.CssSelector("[data-test-field='totalCost']");
    private By _byType = By.CssSelector("[data-test-field='phaseType']");

    #endregion By Locators

    #region Methods

    public void ClickBomName() => ActionsHelper.Click(_byGridName);

    public void ClickCreateNewBOMButton() => ActionsHelper.Click(_byButtonCreateNewBOM);

    public void ClickEditIcon() => ActionsHelper.Click(_byEditIcon);

    public void ClickQuoteId() => ActionsHelper.Click(_byQuoteNumber);

    public void ClickShowAllBomsButton() => ActionsHelper.Click(_byShowAllBOMs);

    public void ClickShowAllQuotesAndOrders() => ActionsHelper.Click(_byShowAllQuotesAndOrders);

    public string ReturnBomName() => ActionsHelper.ReturnText(_byGridBomName);

    public string ReturnLastModified() => ActionsHelper.ReturnText(_byLastModified);

    public string ReturnQuoteId() => ActionsHelper.ReturnText(_byQuoteNumber);

    public string ReturnRequiredByDate() => ActionsHelper.ReturnText(_byRequiredByDate);

    public string ReturnSupplier() => ActionsHelper.ReturnText(_bySupplier);

    public string ReturnTextBomGridContainerNoData() => ActionsHelper.ReturnText(_byBomGridContainerNoData);
    public string ReturnTextOrderGridNoData() => ActionsHelper.ReturnText(_byOrderGridNoDataElement);
    public string ReturnTotalBomsCount() => ActionsHelper.ReturnText(_byTotalBomsCount);

    public string ReturnTotalCost() => ActionsHelper.ReturnText(_byTotalCost);
    public string ReturnTotalOrders() => ActionsHelper.ReturnText(_byTotalOrdersCount);
    public string ReturnType() => ActionsHelper.ReturnText(_byType);

    public void WaitUntilCreateNewBomButtonIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byButtonCreateNewBOM);

    public void WaitUntilProjectDetailsPanelIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byProjectDetailsPanel);

    #endregion Methods
  }
}
