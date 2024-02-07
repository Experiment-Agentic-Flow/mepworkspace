using MEP.automation.core;
using OpenQA.Selenium;

namespace sxui_e2e.Pages
{
  public class ProjectDetailPage : BasePageModel
  {
    public ProjectDetailPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region By Locators

    private By _byBomGridContainerNoData = By.CssSelector("#bomGrid span.dx-datagrid-nodata");
    private By _byBomName = By.CssSelector("[data-test-field='bomName']");
    private By _byBOMTotal = By.Id("bomTotal");
    private By _byButtonCreateNewBOM = By.Id("createNewBom");
    private By _byEditIcon = By.Id("editProjectDetailsButton");
    private By _byLastModified = By.CssSelector("[data-test-field='lastModifiedDate']");
    private By _byProjectDetailsPanel = By.Id("projectDetailsPanel");
    private By _byQuoteNumber = By.CssSelector("[data-test-field='number']");
    private By _byRequiredByDate = By.CssSelector("[data-test-field='requiredByDate']");
    private By _byShowAllBOMs = By.Id("showAllBoms");
    private By _byShowAllQuotesAndOrders = By.Id("showAllQuotesAndOrders");
    private By _bySupplier = By.CssSelector("[data-test-field='supplier']");
    private By _byTotalBomsCount = By.Id("totalBoms");
    private By _byTotalCost = By.CssSelector("[data-test-field='totalCost']");
    private By _byTotalQuantity = By.CssSelector("[data-test-field='totalQuantity']");
    private By _byType = By.CssSelector("[data-test-field='phaseType']");

    #endregion By Locators

    #region Methods

    public void ClickCreateNewBOMButton() => ActionsHelper.Click(_byButtonCreateNewBOM);
    public void ClickEditIcon() => ActionsHelper.Click(_byEditIcon);
    public void ClickShowAllBomsButton() => ActionsHelper.Click(_byShowAllBOMs);
    public void ClickShowAllQuotesAndOrders() => ActionsHelper.Click(_byShowAllQuotesAndOrders);
    public string ReturnTextBomName() => ActionsHelper.ReturnText(_byBomName);
    public string ReturnTextLastModified() => ActionsHelper.ReturnText(_byLastModified);
    public string ReturnTextRequiredByDate() => ActionsHelper.ReturnText(_byRequiredByDate);
    public string ReturnTextSupplier() => ActionsHelper.ReturnText(_bySupplier);
    public string ReturnTextBomGridContainerNoData() => ActionsHelper.ReturnText(_byBomGridContainerNoData);
    public string ReturnTextQuoteNumber() => ActionsHelper.ReturnText(_byQuoteNumber);
    public string ReturnTextTotalBomsCount() => ActionsHelper.ReturnText(_byTotalBomsCount);
    public string ReturnTextType() => ActionsHelper.ReturnText(_byType);
    public string ReturnTextTotalCost() => ActionsHelper.ReturnText(_byTotalCost);
    public string ReturnTextTotalQuantity() => ActionsHelper.ReturnText(_byTotalQuantity);
    public void WaitUntilBOMCountIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byBOMTotal);
    public void WaitUntilCreateNewBomButtonIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byButtonCreateNewBOM);
    public void WaitUntilProjectDetailsPanelIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byProjectDetailsPanel);

    #endregion Methods
  }
}
