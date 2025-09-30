using Io.Cucumber.Messages;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.core.Values;
using MEP.automation.quantityTakeoff.Configs;
using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;
using OpenQA.Selenium.Internal;
using System.Collections.Generic;
using System.Linq;

namespace MEP.automation.quantityTakeoff.Pages
{
  public class TakeoffManagerTablePage : BasePageModel
  {
    private Actions _actions;
    private WebDriverManager _webDriverManager;
    private WaitHelper _waitHelper;
    private Spinners _spinners;

    public TakeoffManagerTablePage(WebDriverManager webDriverManager, WaitHelper waitHelper, Spinners spinners) : base(webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _actions = new Actions(_webDriverManager.WebDriver);
      _waitHelper = waitHelper;
      _spinners = spinners;
    }

    #region By Elements

    private By _byAddTakeoffButton = By.Id("addTakeoffButton");
    private By _byApplyChangesButtonColumnOptionModal = By.Id("submitButton");
    private By _byCancelButtonDiscardChangesPopup = By.Id("modalCancel");
    private By _byCancelButtonSaveAsPopup = By.CssSelector("div[id=\"new-view-content\"] div button[type=\"button\"]");
    private By _byColumnOptionsButton = By.Id("columnOptionsButton");
    private By _byManagePropertyAndColumnOptionsButton = By.Id("managePropertyButton");
    private By _byManagePropertiesAndColumnsCancelButton = By.Id("cancelButton");
    private By _byManagePropertiesAndColumnsApplyButton = By.Id("submitButton");
    private By _byColumnPickerButton = By.Id("columnPicker");
    private By _byColumnPickerPopover = By.CssSelector("div[data-test='itemsContainer']");
    private By _byDeleteButton = By.CssSelector("div[class='dx-datagrid-header-panel'] div[id='deleteContainer']");
    private By _byDeleteViewButtonConfirmationDialog = By.CssSelector("button[id=\"modalSubmit\"]");
    private By _byDiscardChangesButtonDiscardChangesPopup = By.Id("modalSubmit");
    private By _byExpandCollapseIcon = By.CssSelector("table[class='dx-datagrid-table dx-pointer-events-none dx-datagrid-table-fixed'] tbody tr td div[class*=dx-datagrid-group]");
    private By _bySelectrow = By.CssSelector("table[class='dx-datagrid-table dx-pointer-events-none dx-datagrid-table-fixed'] tbody tr [class='row-selector read-only-cell']");
    private By _byExpandCollapseIconViewGroupViewSelectorDropdown = By.CssSelector("div[role=\"listbox\"] div[role=\"group\"] div i");
    private By _byFixedColumnHeaderNames = By.CssSelector("table[class='dx-datagrid-table dx-datagrid-table-fixed dx-pointer-events-none'] tbody tr td[class*='dx-datagrid-action dx-cell-focus-disabled']  div div");
    private By _byGroupHeaderDescription = By.CssSelector("table[class='dx-datagrid-table dx-pointer-events-none dx-datagrid-table-fixed'] tbody tr td div[data-test-group-header=\"itemType\"]");
    private By _byItemDescriptionCell = By.CssSelector("td[class='item-description-class'] div[class='custom-cell-template dx-template-wrapper']");
    private By _byItemDescriptionCellWhenTakeoffItemRowIsInEditMode = By.CssSelector("td[class='item-description-class'] div[class='custom-cell-template dx-template-wrapper'] span");
    private By _byItemGrabber = By.CssSelector("table[class='dx-datagrid-table dx-pointer-events-none dx-datagrid-table-fixed'] tbody tr[class='dx-row dx-data-row dx-column-lines'] td[class=\"row-selector read-only-cell\"][aria-colindex=\"2\"]");
    private By _byItemTypeGroupingChip = By.CssSelector("div[class=\"item-type-class dx-group-panel-item dx-datagrid-action dx-datagrid-drag-action\"]");
    private By _byItemTypeSelected = By.CssSelector("table[style='table-layout: fixed;'] tbody tr td[class='item-type-class dx-hidden-cell'] div");
    private By _byItemTypeTextInputCell = By.CssSelector("table[style='table-layout: fixed;'] tbody tr td[class='item-type-class dx-editor-cell dx-hidden-cell'] div dx-select-box div div div input");
    private By _byOptionsInTheMyViewsGroup = By.XPath("//div[@role=\"listbox\"]//div[@role=\"group\"][2]//following-sibling::div[@role=\"option\"]");
    private By _bySaveViewButtonSaveAsPopup = By.CssSelector("div[id=\"new-view-content\"] div button[type=\"submit\"]");
    private By _byScrollableColumnHeaderNames = By.CssSelector("table[class='dx-datagrid-table dx-datagrid-table-fixed'] tbody tr td[class*='dx-datagrid-action dx-cell-focus-disabled']  div div");
    private By _byViewNameSelected = By.CssSelector("div[class=\"ng-value\"] span[class=\"view-name\"]");
    private By _byViewNameTextInputSaveAsPopup = By.CssSelector("input[placeholder=\"Enter View Name\"]");
    private By _byViewOptionDeleteView = By.XPath("//span[contains(text(), \"Delete View\")]//ancestor::div[2]");
    private By _byViewOptionSaveAs = By.XPath("//span[contains(text(), \"Save As\")]//ancestor::div[2]");
    private By _byViewOptionSaveChanges = By.XPath("//span[contains(text(), \"Save Changes\")]//ancestor::div[2]");
    private By _byViewOptionsButton = By.CssSelector("dx-button[aria-label=\"more-horizontal\"]");
    private By _byViewOptionsDiscardChanges = By.XPath("//span[contains(text(), \"Discard Changes\")]//ancestor::div[2]");
    private By _byViewSelectorDropdown = By.CssSelector("div[id='selectView'] div div ng-select");
    private By _byViewSelectorDropdownOptions = By.CssSelector("div[role=\"option\"] div span[class=\"view-name\"]");
    private By _byViewSelectorDropdownValue = By.CssSelector("ng-select[groupby=\"childItems\"] div div div[class=\"ng-value\"]");
    private By _byDeleteModelSubmit = By.Id("modalSubmit");
    private By _byColumnHeader = By.CssSelector("tr[class='dx-row dx-column-lines dx-header-row'] td[role='columnheader']");
    private By _byViewMenuDropDown = By.XPath("//*[@id=\"viewMenus\"]/mep-view-options");
    private By _byAddNewTakeoffElementToSelectedTakeoffItemButton = By.Id("addTakeoffElementButtonContainer");
    private By _byTakeoffElementQuantityCountCell = By.CssSelector("[class='takeoff-quantity-cell-validation-template dx-template-wrapper'][data-test-field='count.value']");
    private By _byTakeoffItemQuantityCountCell = By.CssSelector("[class='takeoff-quantity-cell-validation-template highlight-text dx-template-wrapper'][data-test-field='count.value']");
    private By _byTakeoffElementContainer = By.Id("takeoff-item-element-container");
    private By _byRestoreIconContainer = By.Id("restoreIconContainer");
    private By _byViewName = By.XPath("//div[@class='option-div']/span");
    private By _byViewOptionList = By.CssSelector(".ng-dropdown-panel.ng-select-bottom");
    private By _byModelPropertiesColumnHeader = By.XPath("//td[@role='columnheader']//div[@class='dx-datagrid-text-content dx-text-content-alignment-right']/div");
    private By _byLiveCountPropertiesElementCellValue = By.XPath("//tr[@class='dx-row dx-column-lines dx-master-detail-row']//td//div[@class='custom-cell-template dx-template-wrapper']//span");
    private By _byElementCellConvertedValue = By.XPath("//div[contains(@class, 'takeoff-quantity-cell-validation-template')]");
    private By _byManagePropertiesAndColumnsActiveList = By.CssSelector("as-split-area#activePanelSplit div.dx-scrollable-wrapper span:not(.setNameStyle.hidden-property)");
    private By _byManagePropertiesAndColumnsInactiveList = By.CssSelector("label[class='col-7 label-style'] span");
    private By _byManagePropertiesAndColumnsPlusIcon = By.XPath("(//i[@class='modus-icons add-circle'])");
    private By _byTakeoffItemDescription = By.CssSelector(".dx-row.dx-data-row.dx-column-lines .item-description-class.dx-hidden-cell #cellText");
    private By _byTakeoffManagerGrid = By.Id("#takeoffItemGrid #mepGrid");
    private By _byModelName = By.CssSelector(".trimble-model-name");
    private By _byElementGrabber = By.CssSelector("table[class='dx-datagrid-table dx-pointer-events-none dx-datagrid-table-fixed'] tbody tr[class='dx-row dx-data-row dx-column-lines'] td[class=\"row-selector read-only-cell\"][aria-colindex=\"1\"]");
    private By _byDefineTakeoffButton = By.Id("defineTakeoffItemsButton");
    private By _byPropertyListDropdown = By.CssSelector("dx-tag-box[itemtemplate=\"propertyListDropdown\"]");
    private By _byPropertyListCombobox = By.CssSelector(".dx-list-items span:first-child");
    private By _byClearChipButton = By.Id("clearChipBtn");
    private By _byApplyChangesButton = By.Id("submitButton");
    #endregion By Elements

    #region Methods

    public void ClickColumnHeaderToSort(int index)
    {
      ActionsHelper.Click(_byColumnHeader, index);
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
    }
    public void ClickTakeoffElementCountCellByIndex(int index) => ActionsHelper.Click(_byTakeoffElementQuantityCountCell, index);
    public void EditTakeoffElementCount(int count, int index)
    {
      ClickTakeoffElementCountCellByIndex(index);
      _waitHelper.PowerNap("xlarge");
      _webDriverManager.WebDriver.SwitchTo().ActiveElement().SendKeys(Keys.Backspace);
      _webDriverManager.WebDriver.SwitchTo().ActiveElement().SendKeys(count.ToString());
      _webDriverManager.WebDriver.SwitchTo().ActiveElement().SendKeys(Keys.Tab);
      _waitHelper.PowerNap("xlarge");
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      WaitHelper.WaitUntilElementIsVisible(_byTakeoffElementContainer);
    }
    public void ClickAddTakeoffButton() => ActionsHelper.Click(_byAddTakeoffButton);
    public void ClickManagePropertyAndColumnOptionsButton() => ActionsHelper.Click(_byManagePropertyAndColumnOptionsButton);
    public void ClickViewMenuDropDown() => ActionsHelper.Click(_byViewMenuDropDown);
    public void ClickApplyChangesButtonColumnOptionsModal() => ActionsHelper.Click(_byApplyChangesButtonColumnOptionModal);
    public void ClickCancelButtonInDiscardChangesPopup() => ActionsHelper.Click(_byCancelButtonDiscardChangesPopup);
    public void ClickCancelButtonInSaveAsPopup() => ActionsHelper.Click(_byCancelButtonSaveAsPopup);
    public void ClickColumnPickerButton() => ActionsHelper.Click(_byColumnPickerButton);
    public void ClickColumnsOptionsButton() => ActionsHelper.Click(_byColumnOptionsButton);
    public void ClickDeleteButton() => ActionsHelper.Click(_byDeleteButton);
    public void ClickDeleteViewButtonInConfirmationDialog() => ActionsHelper.Click(_byDeleteViewButtonConfirmationDialog);
    public void ClickDiscardChangesButtonInDiscardChangesPopup() => ActionsHelper.Click(_byDiscardChangesButtonDiscardChangesPopup);
    public void ClickExpandCollapseIcon(int index)
    {
      ActionsHelper.Click(_byExpandCollapseIcon, index);
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
    }
    public void ClickSelectRow(int index) => ActionsHelper.Click(_bySelectrow, index);
    public void ClickAddNewTakeoffElementToSelectedTakeoffItemButton() => ActionsHelper.Click(_byAddNewTakeoffElementToSelectedTakeoffItemButton);
    public void ClickGridCellByIndex(string gridCellDataTestFieldAttributeValue, int index)
    {
      By byGridCell = By.CssSelector($"div[data-test-field^='{gridCellDataTestFieldAttributeValue}']");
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
      WaitForItemTypeDropDownCellToBeVisible();
      _actions.Click(_webDriverManager.WebDriver.FindElements(_byItemTypeSelected).ElementAt(index)).Perform();
    }
    public void ClickSaveViewButtonInSaveAsPopup() => ActionsHelper.Click(_bySaveViewButtonSaveAsPopup);
    public void ClickTakeoffItemDescriptionCellByIndex(int index) => ActionsHelper.Click(_byItemDescriptionCell, index);
    public void ClickViewOptionsButton() => ActionsHelper.Click(_byViewOptionsButton);
    public void ClickCustomView()
    {
      ClickViewSelectorDropdown();
      ClickViewName(1);
    }
    public bool IsViewOptionDropdownIsDispalyed() => ActionsHelper.IsElementDisplayed(_byViewOptionList, 1000);
    public void ClickViewSelectorDropdown()
    {
      if (!IsViewOptionDropdownIsDispalyed())
      {
        ActionsHelper.Click(_byViewSelectorDropdown);
      }
    }
    public void EditTakeoffItemDescription(string description, int index)
    {
      ClickTakeoffItemDescriptionCellByIndex(index);
      _waitHelper.PowerNap("xlarge");
      _webDriverManager.WebDriver.SwitchTo().ActiveElement().SendKeys(description);
    }
    public void EnterViewNameInSaveAsPopup(string viewName) => ActionsHelper.SendKeys(_byViewNameTextInputSaveAsPopup, viewName);
    public void ExpandMyViewsGroupInViewsSelectorDropdown()
    {
      string value = ActionsHelper.ReturnAttributeValue(_byExpandCollapseIconViewGroupViewSelectorDropdown, "class", 1);
      if (!value.Contains("ticons-arrow_drop_down"))
      {
        ActionsHelper.Click(_byExpandCollapseIconViewGroupViewSelectorDropdown, 1);
      }
    }
    public void ExpandSystemViewsGroupInViewsSelectorDropdown()
    {
      string value = ActionsHelper.ReturnAttributeValue(_byExpandCollapseIconViewGroupViewSelectorDropdown, "class", 0);
      if (!value.Contains("ticons-arrow_drop_down"))
      {
        ActionsHelper.Click(_byExpandCollapseIconViewGroupViewSelectorDropdown, 0);
      }
    }
    public string GetGridCellValueByIndex(string gridCellDataTestFieldAttributeValue, int index)
    {
      By byGridCell = By.CssSelector($"div[data-test-field^='{gridCellDataTestFieldAttributeValue}']");
      string text = ActionsHelper.ReturnText(byGridCell, index);
      return text;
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
    public bool IsDeleteViewOptionEnabled()
    {
      string ariaDisabled = ActionsHelper.ReturnAttributeValue(_byViewOptionDeleteView, "aria-disabled");

      if (ariaDisabled == "true")
      {
        return false;
      }
      else
      {
        return true;
      }
    }
    public bool IsSaveChangesOptionEnabled()
    {
      string ariaDisabled = ActionsHelper.ReturnAttributeValue(_byViewOptionSaveChanges, "aria-disabled");

      if (ariaDisabled == "true")
      {
        return false;
      }
      else
      {
        return true;
      }
    }
    public bool IsSaveAsOptionEnabled()
    {
      string ariaDisabled = ActionsHelper.ReturnAttributeValue(_byViewOptionSaveAs, "aria-disabled");

      if (ariaDisabled == "true")
      {
        return false;
      }
      else
      {
        return true;
      }
    }
    public bool IsTextInputGridCellEnabled(string textInputGridCellDataTestFieldAttributeValue, int index)
    {
      By byTextInputCell = By.CssSelector($"div[data-test-field^='{textInputGridCellDataTestFieldAttributeValue}']");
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
    public void RemoveItemTypeGrouping()
    {
      ActionsHelper.DragAndDrop(_byItemTypeGroupingChip, _byFixedColumnHeaderNames);
    }
    public string ReturnCurrentViewName() => ActionsHelper.ReturnText(_byViewNameSelected);
    public string ReturnGroupHeaderDescription(int index) => ActionsHelper.ReturnText(_byGroupHeaderDescription, index);
    public string ReturnItemDescriptionWhenthatTakeoffItemRowIsInEditMode() => ActionsHelper.ReturnText(_byItemDescriptionCellWhenTakeoffItemRowIsInEditMode);
    public string ReturnItemTypeSelectedByIndex(int index) => ActionsHelper.ReturnAttributeValue(_byItemTypeSelected, "title", index);
    public List<string> ReturnListOfColumnHeaderNames()
    {
      WaitHelper.PowerNap("xlarge");
      var fixedColumnHeaderNames = ActionsHelper.ReturnTextFromWebElementsCollection(_byFixedColumnHeaderNames);
      var scrollableColumnHeaderNames = ActionsHelper.ReturnTextFromWebElementsCollection(_byScrollableColumnHeaderNames);
      return fixedColumnHeaderNames.Concat(scrollableColumnHeaderNames).ToList();
    }
    public List<string> ReturnListOfTakeoffItemDescription() => ActionsHelper.ReturnAttributeValueFromACollectionOfWebElements(_byItemDescriptionCell, "title");
    public List<string> ReturnListOfViewOptionsFromMyViewsGroup() => ActionsHelper.ReturnTextFromWebElementsCollection(_byOptionsInTheMyViewsGroup);
    public List<string> ReturnListOfViewOptionsFromViewSelectorDropdown() => ActionsHelper.ReturnTextFromWebElementsCollection(_byViewSelectorDropdownOptions);
    public string ReturnTakeoffItemDescriptionByIndex(int index) => ActionsHelper.ReturnAttributeValue(_byItemDescriptionCell, "title", index);
    public string ReturnViewSelectorDropdownValue() => ActionsHelper.ReturnText(_byViewSelectorDropdownValue);
    public string ReturnViewSelectorMenuOptionText(int index) => ActionsHelper.ReturnText(_byViewSelectorDropdownOptions, index);
    public void SelectDefaultViewFromViewSelectorDropdown()
    {
      ClickViewSelectorDropdown();
      ActionsHelper.Click(_byViewSelectorDropdownOptions, 0);
    }
    public void SelectDeleteViewFromViewOptionsMenu() => ActionsHelper.Click(_byViewOptionDeleteView);
    public void SelectDiscardChangesFromViewOptionsMenu() => ActionsHelper.Click(_byViewOptionsDiscardChanges);
    public void SelectFirstItemInTheTakeoffManagerTable(int index) => ActionsHelper.Click(_byItemGrabber, index);
    public void SelectSaveAsFromViewOptionsMenu() => ActionsHelper.Click(_byViewOptionSaveAs);
    public void SelectSaveChangesFromViewOptionsMenu() => ActionsHelper.Click(_byViewOptionSaveChanges);
    public void WaitForItemTypeDropDownCellToBeVisible() => WaitHelper.WaitUntilAllElementsArePresent(_byItemTypeSelected);
    public void WaitUntilColumnPickerPopoverIsInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byColumnPickerPopover);
    public void WaitUntilColumnPickerPopoverIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byColumnPickerPopover);
    public void ClickDeleteModalSubmit() => ActionsHelper.Click(_byDeleteModelSubmit);
    public string ReturnTakeoffItemQuantityCountCell() => ActionsHelper.ReturnText(_byTakeoffItemQuantityCountCell);
    public void ClickRestoreIcon()
    {
      ActionsHelper.Click(_byRestoreIconContainer);
      _webDriverManager.WebDriver.SwitchTo().ActiveElement().SendKeys(Keys.Tab);
    }
    public int ReturnNumberOfViews() => ActionsHelper.ReturnCount(_byViewName, 5000);
    public string ReturnViewName(int index = 0) => ActionsHelper.ReturnText(_byViewName, index);
    public void ClickViewName(int index = 0) => ActionsHelper.Click(_byViewName, index);
    public void DeleteAllUserViews()
    {
      ClickViewSelectorDropdown();
      var count = ReturnNumberOfViews();
      for (int i = 0; i < count; i++)
      {
        ClickViewSelectorDropdown();
        var viewName = ReturnViewName(i);
        if (viewName != "Default" && viewName != "Automation" && viewName != "Default Edited")
        {
          ClickViewName(i);
          ClickViewMenuDropDown();
          _spinners.WaitForWhiteBlueSpinnerToBeVisible();
          _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
          SelectDeleteViewFromViewOptionsMenu();
          ClickDeleteViewButtonInConfirmationDialog();
        }
      }
    }
    public void SelectDefaultView()
    {
      ClickViewSelectorDropdown();
      ClickViewName(0);
    }
    public List<string> RetrieveThePropertiesColumnHeader()
    {
      return ActionsHelper.ReturnTextFromWebElementsCollection(_byModelPropertiesColumnHeader);
    }
    public string ReturnLiveCountPropertiesElementCellValue(int index) => ActionsHelper.ReturnText(_byLiveCountPropertiesElementCellValue, index);
    public string ReturnElementCellConvertedValue(int index) => ActionsHelper.ReturnText(_byElementCellConvertedValue, index);
    public List<string> ReturnActivePropertiesAndColumnsList()
    {
      return ActionsHelper.ReturnTextFromWebElementsCollection(_byManagePropertiesAndColumnsActiveList);
    }
    public void ClickManagePropertiesAndColumnsHideButton()
    {
      By byHideSpecificColumn = By.CssSelector("div.checkbox-container input[type='checkbox']:not(#hideColumn-itemDescription, #hideColumn-origin)");
      ActionsHelper.ClickMultipleRows(byHideSpecificColumn, 3);
    }
    public void ClickManagePropertiesAndColumnsCancelButton() => ActionsHelper.Click(_byManagePropertiesAndColumnsCancelButton);
    public void ClickManagePropertiesAndColumnsApplyButton() => ActionsHelper.Click(_byManagePropertiesAndColumnsApplyButton);
    public void clickManagePropertiesAndColumnsPlusIcon(int index) => ActionsHelper.Click(_byManagePropertiesAndColumnsPlusIcon, index);
    public string ReturnInactivePropertiesAndColumnsList(int index)
    {
      WaitHelper.PowerNap("xlarge");
      return ActionsHelper.ReturnText(_byManagePropertiesAndColumnsInactiveList, index);
    }
    public string ReturnTakeoffItemDescription(int index)
    {
      //WaitHelper.PowerNap("xlarge");
      return ActionsHelper.ReturnText(_byTakeoffItemDescription, index);
    }
    public bool IsModelNameDisplayed() => ActionsHelper.IsElementVisible(_byModelName);
    public bool IsTakeoffManagerGridDisplayed() => ActionsHelper.IsElementVisible(_byTakeoffManagerGrid);
    public List<string> ReturnInActivePropertiesAndColumnsList()
    {
      return ActionsHelper.ReturnTextFromWebElementsCollection(_byManagePropertiesAndColumnsInactiveList);
    }
    public void SelectFirstElementInTheTakeoffManagerTable(int index) => ActionsHelper.Click(_byElementGrabber, index);
    public void ClickDefineTakeoffButton() => ActionsHelper.Click(_byDefineTakeoffButton);
    public void ClickPropertyListDropdown() => ActionsHelper.Click(_byPropertyListDropdown);
    public void SelectProperties(string property)
    {
      ClickPropertyListDropdown();
      ActionsHelper.ClickOnEqualText(_byPropertyListCombobox, property);
    }
    public void ClickClearChipButton(int index) => ActionsHelper.Click(_byClearChipButton,index);
    public void ClickApplyChangesButton() => ActionsHelper.Click(_byApplyChangesButton);

    #endregion Methods
  }
}
