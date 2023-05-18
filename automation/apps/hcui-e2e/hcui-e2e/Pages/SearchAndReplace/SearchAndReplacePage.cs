using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.SearchAndReplace
{
  public class SearchAndReplacePage : BasePageModel
  {
    public SearchAndReplacePage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By elements

    private By _byCatalogNumberHeader = By.CssSelector("#customItemTakeoffGrid [data-test-header='catalogNumber']");
    private By _byCusomItemLink = By.CssSelector(".audittrail-item-replace-toolbar #estimateTakeoffCustomItem");
    private By _byReplaceItemButton = By.Id("replaceItemButton");
    private By _byRowSelector = By.CssSelector("[class='row-selector read-only-cell']");

    #endregion By elements

    #region Methods

    public void ClickCustomItemsLink() => ActionsHelper.Click(_byCusomItemLink);

    public void ClickOnLineItem(int index) => ActionsHelper.Click(_byRowSelector, index: index);

    public void ClickReplaceItemButton() => ActionsHelper.Click(_byReplaceItemButton);

    public void WaitForCatalogNumberHeaderToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byCatalogNumberHeader);

    #endregion Methods
  }
}
