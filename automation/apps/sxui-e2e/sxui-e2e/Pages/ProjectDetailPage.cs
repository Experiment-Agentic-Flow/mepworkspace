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
    private By _byBOMTotal = By.Id("bomTotal");
    private By _byButtonCreateNewBOM = By.Id("createNewBom");
    private By _byEditIcon = By.Id("editProjectDetailsButton");
    private By _byGridBomName = By.CssSelector("[data-test-field='name']");
    private By _byProjectDetailsPanel = By.Id("projectDetailsPanel");
    private By _byShowAllBOMs = By.Id("showAllBoms");
    private By _byTotalBomsCount = By.Id("totalBoms");

    #endregion By Locators

    #region Methods

    public void ClickBomName(int index = 0) => ActionsHelper.Click(_byGridBomName, index);

    public void ClickCreateNewBOMButton() => ActionsHelper.Click(_byButtonCreateNewBOM);

    public void ClickEditIcon() => ActionsHelper.Click(_byEditIcon);

    public void ClickShowAllBomsButton() => ActionsHelper.Click(_byShowAllBOMs);

    public string ReturnTextBomGridContainerNoData() => ActionsHelper.ReturnText(_byBomGridContainerNoData);

    public string ReturnTextTotalBomsCount() => ActionsHelper.ReturnText(_byTotalBomsCount);

    public void WaitUntilBOMCountIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byBOMTotal);

    public void WaitUntilCreateNewBomButtonIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byButtonCreateNewBOM);

    public void WaitUntilProjectDetailsPanelIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byProjectDetailsPanel);

    #endregion Methods
  }
}
