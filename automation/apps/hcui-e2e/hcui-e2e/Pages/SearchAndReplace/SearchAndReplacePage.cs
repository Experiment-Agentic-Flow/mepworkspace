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
    private By _byRowSelector = By.CssSelector("body > mep-app:nth-child(1) > div:nth-child(1) > mep-layout:nth-child(1) > div:nth-child(1) > div:nth-child(4) > div:nth-child(2) > mep-estimate-takeoff:nth-child(2) > div:nth-child(1) > div:nth-child(2) > mep-takeoff-audit-trail:nth-child(2) > div:nth-child(1) > mep-takeoff-replace-item:nth-child(2) > div:nth-child(1) > mep-slider-panel:nth-child(1) > div:nth-child(3) > div:nth-child(2) > div:nth-child(9) > div:nth-child(2) > mep-custom-item-takeoff-grid:nth-child(1) > div:nth-child(1) > mep-grid:nth-child(1) > dx-data-grid:nth-child(1) > div:nth-child(1) > div:nth-child(6) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > table:nth-child(1) > tbody:nth-child(2) > tr:nth-child(1)");

    #endregion By elements

    #region Methods

    public void ClickCustomItemsLink() => ActionsHelper.Click(_byCusomItemLink);

    public void ClickOnLineItem(int index) => ActionsHelper.Click(_byRowSelector, index: index);

    public void ClickReplaceItemButton() => ActionsHelper.Click(_byReplaceItemButton);

    public void WaitForCatalogNumberHeaderToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byCatalogNumberHeader);

    #endregion Methods
  }
}
