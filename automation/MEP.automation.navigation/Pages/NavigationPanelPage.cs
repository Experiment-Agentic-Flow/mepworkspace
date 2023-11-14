using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
// ReSharper disable InconsistentNaming

namespace MEP.automation.navigation.Pages
{
  public class NavigationPanelPage : BasePageModel
  {
    public NavigationPanelPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region By Locators

    private By _byMyBOMs = By.Id("menuMyBoms");
    private By _byJobAnalysisLink = By.Id("menujobAnalysis");
    private By _byManageContractorsLink = By.Id("menuContractorManagement");
    private By _byMyQuotesOrdersLink = By.Id("menuMyQuotesAndOrders");
    private By _byMySuppliersLink = By.Id("menuMyDistributors");
    private By _byPriceFileProcessingLink = By.Id("menuPriceFileProcessing");
    private By _byQuotesOrdersLink = By.Id("menuQuotesAndOrders");
    private By _bySearchLink = By.Id("menuSearch");
    private By _bySettingsLink = By.Id("menuSettings");
    private By _costLibrariesLink = By.Id("left-nav-menu-item-cost-library");
    private By _estimatesLink = By.Id("left-nav-menu-item-estimate");
    private By _projectsLink = By.Id("left-nav-menu-item-project");

    #endregion By Locators

    #region Methods

    public void ClickJobAnalysisLink() => ActionsHelper.Click(_byJobAnalysisLink);

    public void ClickManageContractorsLink() => ActionsHelper.Click(_byManageContractorsLink);
    public void ClickMyBOMsLink() => ActionsHelper.Click(_byMyBOMs);
    public void ClickMyQuotesOrdersLink() => ActionsHelper.Click(_byMyQuotesOrdersLink);

    public void ClickMySuppliersLink() => ActionsHelper.Click(_byMySuppliersLink);

    public void ClickPriceFileProcessingLink() => ActionsHelper.Click(_byPriceFileProcessingLink);

    public void ClickQuotesOrdersLink() => ActionsHelper.Click(_byQuotesOrdersLink);

    public void ClickSearchLink() => ActionsHelper.Click(_bySearchLink);

    public void ClickSettingshLink() => ActionsHelper.Click(_bySettingsLink);

    public void ClickCostLibrariesLink() => ActionsHelper.Click(_costLibrariesLink);

    public void ClickEstimatesLink() => ActionsHelper.Click(_estimatesLink);

    public void ClickProjectsLink() => ActionsHelper.Click(_projectsLink);

    #endregion Methods
  }
}
