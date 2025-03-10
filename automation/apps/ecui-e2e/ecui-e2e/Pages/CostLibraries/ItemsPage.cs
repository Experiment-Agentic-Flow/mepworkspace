using MEP.automation.core;
using OpenQA.Selenium;

namespace ecui_e2e.Pages.CostLibraries
{
  public class ItemsPage : BasePageModel
  {
    public ItemsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {

    }

    #region // By Locators

    private By _byAddButton = By.Id("add-itemButton");
    private By _byCostTypesSelected = By.CssSelector("div[id*=':costTypesSel'] span");
    private By _byEmptyStateNoItems = By.Id("undefined-noitems");
    private By _byExpandCollapseIcons = By.CssSelector("div[id*=':expand-collapse'] i");
    private By _byItemCodeTextInput = By.CssSelector("input[id*=':code']");
    private By _byItemCodeUndefinedRow = By.Id("item::code");
    private By _byItemDescriptionTextInput = By.CssSelector("input[id*=':description']");
    private By _byTakeoffUnit = By.CssSelector("div[id*=':takeoffUnit'] span");
    private By _byItemRows = By.ClassName("item-row-container");
    private By _byMoreButton = By.CssSelector("button[id='Button']");
    private By _byMoreDelete = By.Id("bsdropdown-noroute-item-Delete");
    private By _byMoreDuplicate = By.Id("bsdropdown-noroute-item-Duplicate");
    private By _byTaxableCheckboxes = By.CssSelector("div[id*=':isTaxable'] span");
    private By _byGreenToaster = By.Id("snacktest");


    #endregion // By Locators

    #region // Methods

    public bool AreThereAnyItems() => ActionsHelper.IsElementDisplayed(_byEmptyStateNoItems);

    public void ClickAddButton() => ActionsHelper.Click(_byAddButton);

    public void ClickExpandCollapseIcon(int index)
    {
      WaitHelper.WaitUntilElementIsVisible(_byExpandCollapseIcons);
      ActionsHelper.Click(_byExpandCollapseIcons, index);
    }

    public void ClickMoreButton(int index) => ActionsHelper.Click(_byMoreButton, index);

    public void ClickMoreDelete(int index) => ActionsHelper.Click(_byMoreDelete, index);

    public void ClickMoreDuplicate(int index) => ActionsHelper.Click(_byMoreDuplicate, index);

    public void ClickTaxableCheckBox(int index) => ActionsHelper.Click(_byTaxableCheckboxes, index);

    public void EnterItemCodeForUndefinedRow(string code) => ActionsHelper.SendKeys(_byItemCodeUndefinedRow, code);

    public void EnterItemDescription(int index, string description) => ActionsHelper.SendKeys(_byItemDescriptionTextInput, description, index);
    public void ClickTakeoffUnit(int index) => ActionsHelper.Click(_byTakeoffUnit, index);
    public void ClickCostTypesSelected() => ActionsHelper.Click(_byCostTypesSelected);
    public void SelectCostType(string costType)
    {
      var checkbox = By.CssSelector($"div.selected-text[title='{costType}'] input[type='checkbox']");
      if (!ActionsHelper.ReturnIsElementSelected(checkbox))
      {
        ActionsHelper.Click(checkbox);
      }
    }

    public List<string> GetCostTypesSelected(int index)
    {
      List<string> costTypesSelected = new List<string>();
      string str = ActionsHelper.ReturnText(_byCostTypesSelected, index);
      var result = str.Split(',');
      foreach (var item in result)
      {
        costTypesSelected.Add(item.Trim());
      }
      return costTypesSelected;
    }

    public int GetCountOfItemRows() => ActionsHelper.ReturnCount(_byItemRows);

    public string GetItemCodeByIndex(int index) => ActionsHelper.ReturnAttributeValue(_byItemCodeTextInput, "title", index);

    public string GetItemDescriptionByIndex(int index) => ActionsHelper.ReturnAttributeValue(_byItemDescriptionTextInput, "title", index);

    public List<string> GetListOfItemCodes() => ActionsHelper.ReturnAttributeValueFromACollectionOfWebElements(_byItemCodeTextInput, "title");

    public string GetTaxableCheckboxBgColor(int index) => ActionsHelper.ReturnCssValue(_byTaxableCheckboxes, "background-color", index);
    public void WaitForTheGreenToasterToAppear() => WaitHelper.WaitUntilElementIsVisible(_byGreenToaster);

    public bool isItemRowExpanded(int index)
    {
      string result = ActionsHelper.ReturnAttributeValue(_byExpandCollapseIcons, "class", index);
      if (result == "ticons ticons-chevron_down")
      {
        return true;
      }
      else
      {
        return false;
      }
    }

    public bool IsItemTaxable(int index)
    {
      string result = GetTaxableCheckboxBgColor(index);
      if (result == "rgb(55, 93, 154)")
      {
        return true;
      }
      else
      {
        return false;
      }
    }

    public void WaitUntilItemRowCountChanges(int countBeforeTheChangeWasMade) => WaitHelper.WaitUntilCountChanges(_byItemRows, countBeforeTheChangeWasMade);

    #endregion // Methods
  }
}
