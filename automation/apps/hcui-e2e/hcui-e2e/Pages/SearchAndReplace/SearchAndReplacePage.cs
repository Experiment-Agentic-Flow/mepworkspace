using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;

namespace hcui_e2e.Pages.SearchAndReplace
{
  public class SearchAndReplacePage : BasePageModel
  {
    public SearchAndReplacePage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }
    #region By elements
    private By _byCusomItemLink = By.CssSelector(".audittrail-item-replace-toolbar #estimateTakeoffCustomItem");
    private By _byCustomItemDataTable = By.CssSelector("#mepGrid > div > div.dx-datagrid-rowsview.dx-scrollable.dx-visibility-change-handler.dx-scrollable-both.dx-scrollable-simulated > div > div > div.dx-scrollable-content > div > table > tbody");
    private By _byRowSelector = By.CssSelector(".row-selector.read-only-cell");
    private By _byReplaceItemButton = By.Id("replaceItemButton");
    private By _byCatalogNumberHeader = By.CssSelector("#takeoffGrid [data-test-header=\"catalogNumber\"]");
    #endregion

    #region IWebElement elements
    private IWebElement _customItemGrid => WebDriver.FindElement(By.Id("takeoffGrid"));
    private IWebElement _customItemDataTable => _customItemGrid.FindElement(_byCustomItemDataTable);
    #endregion

    #region IReadOnlyCollection<IWebElement>
    private IReadOnlyCollection<IWebElement> _allRowSelectors => _customItemDataTable.FindElements(_byRowSelector);
    #endregion

    #region Methods
    public void ClickCustomItemsLink() => ActionsHelper.Click(_byCusomItemLink);
    public void ClickOnLineItem(int index) => ActionsHelper.Click(_allRowSelectors.ElementAt(index));
    public void ClickReplaceItemButton() => ActionsHelper.Click(_byReplaceItemButton);
    public void WaitForCatalogNumberHeaderToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byCatalogNumberHeader);
    #endregion
  }
}
