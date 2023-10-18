using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;

namespace MEP.automation.quantityTakeoff.Pages
{
  public class TakeoffManagerTablePage : BasePageModel
  {
    private Lazy<By> _byGridCellSelector;
    private string _gridCellDataTestFieldAttributeValue;
    private WebDriverManager _webDriverManager;
    private Actions _actions;

    public TakeoffManagerTablePage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _actions = new Actions(_webDriverManager.WebDriver);

      _byGridCellSelector = new Lazy<By>(() =>
      {
        return By.CssSelector($"div[data-test-field^='{_gridCellDataTestFieldAttributeValue}']");
      });
    }

    #region By Elements

    private By _byAddTakeoffButton = By.Id("createButton");
    private By _byDeleteButton = By.CssSelector("div[class='dx-datagrid-header-panel'] div[id='deleteContainer']");
    private By _byItemDescriptionCell = By.CssSelector("td[class='item-description-class'] div[data-test-field='itemDescription']");
    private By _byItemDescriptionCellWhenTakeoffItemRowIsInEditMode = By.CssSelector("td[class='item-description-class dx-datagrid-validator dx-validator dx-visibility-change-handler'] div[data-test-field='itemDescription']");
    private By _byItemGrabber = By.CssSelector("tr[class='dx-row dx-data-row dx-column-lines'] td[tabindex='0']");
    private By _byItemTypeSelected = By.CssSelector("table[style='table-layout: fixed;'] tbody tr td[class='item-type-class dx-hidden-cell'] div");
    private By _byItemTypeTextInputCell = By.CssSelector("table[style='table-layout: fixed;'] tbody tr td[class='item-type-class dx-editor-cell dx-hidden-cell'] div dx-select-box div div div input");
    private By _byToastMessage = By.CssSelector("[class= \"dx-toast-message\"]");
    private By _byViewSelectorDropdown = By.CssSelector("div[id='selectView'] div div ng-select");
    private By _byViewSelectorDropdownOptions = By.CssSelector("div[class*='ng-option ng-option-']");
    private By _byColumnPickerButton = By.Id("columnPicker");
    private By _byColumnPickerPopover = By.CssSelector("div[data-test='itemsContainer']");
    private By _byFixedColumnHeaderNames = By.CssSelector("table[class='dx-datagrid-table dx-datagrid-table-fixed dx-pointer-events-none'] tbody tr td[class*='dx-datagrid-action dx-cell-focus-disabled']  div div");
    private By _byScrollableColumnHeaderNames = By.CssSelector("table[class='dx-datagrid-table dx-datagrid-table-fixed'] tbody tr td[class*='dx-datagrid-action dx-cell-focus-disabled']  div div");

    #endregion By Elements

    #region Methods

    public void ClickAddTakeoffButton() => ActionsHelper.Click(_byAddTakeoffButton);

    public void ClickColumnPickerButton() => ActionsHelper.Click(_byColumnPickerButton);

    public void ClickDeleteButton() => ActionsHelper.Click(_byDeleteButton);

    public void ClickGridCellByIndex(string gridCellDataTestFieldAttributeValue, int index)
    {
      _gridCellDataTestFieldAttributeValue = gridCellDataTestFieldAttributeValue;
      By byGridCell = _byGridCellSelector.Value;
      ActionsHelper.Click(byGridCell, index);
    }

    public void ClickItemTypeDropDownCellByIndex(int index)
    {
      // We cannot use our ActionsHelper.Click() method here
      // because that method waits until the element is clickable
      // which results in a timeout exception as the element is not clickable
      // Also, we cannot use the native Selenium Click() method here
      // as it internally checks if the element is clickable or not
      // so we need to use the Actions class here as it doesn't wait until the element is clickable.
      // For more details, please see the comment section of HON-23572.

      _actions.Click(_webDriverManager.WebDriver.FindElements(_byItemTypeSelected).ElementAt(index)).Perform();
    }

    public void ClickTakeoffItemDescriptionCellByIndex(int index) => ActionsHelper.Click(_byItemDescriptionCell, index);

    public void ClickViewSelectorDropdown() => ActionsHelper.Click(_byViewSelectorDropdown);

    public void EditTakeoffItemDescription(string description, int index)
    {
      ClickTakeoffItemDescriptionCellByIndex(index);
      _webDriverManager.WebDriver.SwitchTo().ActiveElement().SendKeys(description);
    }

    public decimal GetGridCellValueByIndex(string gridCellDataTestFieldAttributeValue, int index)
    {
      _gridCellDataTestFieldAttributeValue = gridCellDataTestFieldAttributeValue;
      By byGridCell = _byGridCellSelector.Value;
      string text = ActionsHelper.ReturnText(byGridCell, index);
      return Math.Round(decimal.Parse(text), 2);
    }

    public bool IsActiveItemTypeCellEnabled()
    {
      // We cannot use our ActionsHelper.IsElementEnabled() method here
      // because that method waits until the element is clickable
      // which results in a timeout exception as the element is not clickable
      // so we need to use the native Selenium IsEnabled() method here as it doesn't wait until the element is clickable.
      // For more details, please see the comment section of HON-23572.

      var element = _webDriverManager.WebDriver.FindElement(_byItemTypeTextInputCell);
      return element.Enabled;
    }

    public bool IsTextInputGridCellEnabled(string textInputGridCellDataTestFieldAttributeValue, int index)
    {
      _gridCellDataTestFieldAttributeValue = textInputGridCellDataTestFieldAttributeValue;
      By byTextInputCell = _byGridCellSelector.Value;
      string className = ActionsHelper.ReturnAttributeValue(byTextInputCell, "class", index);

      if (className.Contains("read-only-cell"))
      {
        return false;
      }
      else
      {
        return true;
      }
    }

    public string ReturnItemDescriptionWhenthatTakeoffItemRowIsInEditMode() => ActionsHelper.ReturnAttributeValue(_byItemDescriptionCellWhenTakeoffItemRowIsInEditMode, "title");

    public string ReturnItemTypeSelectedByIndex(int index) => ActionsHelper.ReturnAttributeValue(_byItemTypeSelected, "title", index);

    public List<string> ReturnListOfColumnHeaderNames()
    {
      var fixedColumnHeaderNames = ActionsHelper.ReturnTextFromWebElementsCollection(_byFixedColumnHeaderNames);
      var scrollableColumnHeaderNames = ActionsHelper.ReturnTextFromWebElementsCollection(_byScrollableColumnHeaderNames);
      return fixedColumnHeaderNames.Concat(scrollableColumnHeaderNames).ToList();
    }

    public List<string> ReturnListOfTakeoffItemDescription() => ActionsHelper.ReturnAttributeValueFromACollectionOfWebElements(_byItemDescriptionCell, "title");

    public string ReturnTakeoffItemDescriptionByIndex(int index) => ActionsHelper.ReturnAttributeValue(_byItemDescriptionCell, "title", index);

    public string ReturnToastMessage() => ActionsHelper.ReturnText(_byToastMessage);

    public void SelectDefaultViewFromViewSelectorDropdown()
    {
      ClickViewSelectorDropdown();
      ActionsHelper.Click(_byViewSelectorDropdownOptions, 0);
    }

    public void SelectFirstItemInTheTakeoffManagerTable() => ActionsHelper.Click(_byItemGrabber);

    public void WaitForInvisibilityOfToastMessage() => WaitHelper.WaitUntilElementIsInvisible(_byToastMessage);

    public void WaitForVisibilityOfToastMessage() => WaitHelper.WaitUntilElementIsVisible(_byToastMessage);

    public void WaitUntilColumnPickerPopoverIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byColumnPickerPopover);

    public void WaitUntilColumnPickerPopoverIsInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byColumnPickerPopover);

    #endregion Methods
  }
}
