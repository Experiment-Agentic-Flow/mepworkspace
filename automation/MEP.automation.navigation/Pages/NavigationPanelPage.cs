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

    private By _costLibrariesLink = By.Id("left-nav-menu-item-cost-library");
    private By _estimatesLink = By.Id("left-nav-menu-item-estimate");
    private By _myBOMs = By.Id("menuMyBoms");
    private By _myQuotesOrdersLink = By.Id("menuMyQuotesAndOrders");
    private By _projectsLink = By.Id("left-nav-menu-item-project");
    private By _searchLink = By.Id("menuSearch");

    #endregion By Locators

    #region Methods

    public void ClickCostLibrariesLink() => ActionsHelper.Click(_costLibrariesLink);

    public void ClickEstimatesLink() => ActionsHelper.Click(_estimatesLink);

    public void ClickMyBOMsLink() => ActionsHelper.Click(_myBOMs);

    public void ClickMyQuotesOrdersLink() => ActionsHelper.Click(_myQuotesOrdersLink);

    public void ClickProjectsLink() => ActionsHelper.Click(_projectsLink);

    public void ClickSearchLink() => ActionsHelper.Click(_searchLink);

    #endregion Methods
  }
}
