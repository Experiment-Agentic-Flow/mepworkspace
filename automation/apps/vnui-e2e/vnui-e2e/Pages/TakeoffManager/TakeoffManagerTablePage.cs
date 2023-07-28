using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace vnui_e2e.Pages.TakeoffManager
{
  public class TakeoffManagerTablePage : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    public TakeoffManagerTablePage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _webDriverManager = webDriverManager;
    }

    #region By Elements

    private By _byAddTakeoffButton = By.Id("createButton");
    private By _byItemDescription = By.CssSelector("td[class='item-description-class'] div[data-test-field='itemDescription']");
    private By _byItemTypeSelected = By.CssSelector("table[style='table-layout: fixed;'] tbody tr td[class='item-type-class dx-hidden-cell'] div");
    private IWebElement _itemDescription => WebDriver.FindElement(_byItemDescription);

    #endregion By Elements

    #region Methods

    public void ClickAddTakeoffButton() => ActionsHelper.Click(_byAddTakeoffButton);

    public decimal GetQuantityGridCellValueByIndex(string quantityCellName, int index)
    {
      var quantityCell = By.CssSelector("div[data-test-field^='" + quantityCellName + "']");
      string text = ActionsHelper.ReturnText(quantityCell, index);
      return Math.Round(decimal.Parse(text), 2);
    }

    public string ReturnItemTypeSelectedByIndex(int index) => ActionsHelper.ReturnAttributeValue(_byItemTypeSelected, "title", index);

    public List<string> ReturnListOfTakeoffItemDescription() => ActionsHelper.ReturnAttributeValueFromACollectionOfWebElements(_byItemDescription, "title");

    public string ReturnTakeoffItemDescriptionByIndex(int index) => ActionsHelper.ReturnAttributeValue(_byItemDescription, "title", index);

    public void EditTakeoffItemDescription(string description, int index)
    {
      ActionsHelper.Click(_byItemDescription, index);
      _webDriverManager.WebDriver.SwitchTo().ActiveElement().SendKeys(description);
      //ActionsHelper.SendKeys(_byItemDescription, description, index);
    }

    #endregion Methods
  }
}
