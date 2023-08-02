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
    private By _byItemDescriptionCell = By.CssSelector("td[class='item-description-class'] div[data-test-field='itemDescription']");
    private By _byItemDescriptionCellWhenTakeoffItemRowIsInEditMode = By.CssSelector("td[class='item-description-class dx-datagrid-validator dx-validator dx-visibility-change-handler'] div[data-test-field='itemDescription']");
    private By _byItemTypeSelected = By.CssSelector("table[style='table-layout: fixed;'] tbody tr td[class='item-type-class dx-hidden-cell'] div");
    private By _byDeleteButton = By.CssSelector("div[class='dx-datagrid-header-panel'] div[id='deleteContainer']");
    private By _byDeleteButtonDisable = By.CssSelector("Button[class='theme-input-icon ticons ticons-trash_outline action-icon icon-small btn-disabled']");
    private By _byGreenToastMessage = By.Id("dx-toast-message");
    private By _byItemRow = By.CssSelector("tr[class='dx-row dx-data-row dx-column-lines']");

    #endregion By Elements

    #region Methods

    public void ClickAddTakeoffButton() => ActionsHelper.Click(_byAddTakeoffButton);

    public void ClickTakeoffItemDescriptionCellByIndex(int index) => ActionsHelper.Click(_byItemDescriptionCell, index);

    public void EditTakeoffItemDescription(string description, int index)
    {
      ClickTakeoffItemDescriptionCellByIndex(index);
      _webDriverManager.WebDriver.SwitchTo().ActiveElement().SendKeys(description);
    }

    public decimal GetQuantityGridCellValueByIndex(string quantityCellName, int index)
    {
      var quantityCell = By.CssSelector("div[data-test-field^='" + quantityCellName + "']");
      string text = ActionsHelper.ReturnText(quantityCell, index);
      return Math.Round(decimal.Parse(text), 2);
    }

    public string ReturnItemDescriptionWhenthatTakeoffItemRowIsInEditMode() => ActionsHelper.ReturnAttributeValue(_byItemDescriptionCellWhenTakeoffItemRowIsInEditMode, "title");

    public string ReturnItemTypeSelectedByIndex(int index) => ActionsHelper.ReturnAttributeValue(_byItemTypeSelected, "title", index);

    public List<string> ReturnListOfTakeoffItemDescription() => ActionsHelper.ReturnAttributeValueFromACollectionOfWebElements(_byItemDescriptionCell, "title");

    public string ReturnTakeoffItemDescriptionByIndex(int index) => ActionsHelper.ReturnAttributeValue(_byItemDescriptionCell, "title", index);

    public void ClickTakeoffItemRowByIndex(int index) => ActionsHelper.Click(_byItemRow, index);

    public void ClickDeleteButton() => ActionsHelper.Click(_byDeleteButton);

    public void WaitForDeleteIconToBeClickableAndVisible() => WaitHelper.WaitUntilElementIsInvisible(_byDeleteButtonDisable);

    public void WaitForGreenToastMessageToBeInVisible() => WaitHelper.WaitUntilElementIsInvisible(_byGreenToastMessage);

    #endregion Methods
  }
}
