using MEP.automation.core;
using OpenQA.Selenium;

namespace ecui_e2e.Pages.SystemLevelTables
{
  public class CostTypeTablePage : BasePageModel
  {
    public CostTypeTablePage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region // By Locators

    private By _byAddButton = By.Id("Button");
    private By _byCostTypeNameInputFields = By.CssSelector("input[id*='costcategory-name']");
    private By _byCostTypeRows = By.CssSelector("twineworkspace-cost-type-row[id='costcategory']");
    private By _byMoreButton = By.CssSelector("button[id*='cost-type-more-menu']");
    private By _byMoreDelete = By.Id("bsdropdown-noroute-item-Delete");
    private By _byMoreDuplicate = By.Id("bsdropdown-noroute-item-Duplicate");
    private By _byUndefinedCostCategoriesListItems = By.CssSelector("ul[id='costtype-undefinedList'] a[class='dropdown-item useEllipses centerVertical']");
    private By _byUndefinedRowCostCategory = By.Id("costtype-undefinedSel");
    private By _byUndefinedRowCostTypeName = By.Id("costcategory-name-undefined");

    #endregion // By Locators

    #region // Methods

    public void ClickAddButton() => ActionsHelper.Click(_byAddButton);

    public void ClickCostCategoryDropDown()
    {
      ActionsHelper.Click(_byUndefinedRowCostCategory);
    }

    public void ClickMoreButtonOnTheLastCostTypeRow()
    {
      int index = ActionsHelper.ReturnCount(_byMoreButton) - 1;
      ActionsHelper.Click(_byMoreButton, index);
    }

    public void EnterCostTypeNameForTheUndefinedRow(string name) => ActionsHelper.SendKeys(_byUndefinedRowCostTypeName, name);

    public string GetCostTypeNameFromTheLastCostTypeRow()
    {
      return ActionsHelper.ReturnAttributeValueFromACollectionOfWebElements(_byCostTypeNameInputFields, "title").Last();
    }

    public int GetCostTypeRowsCount()
    {
      return ActionsHelper.ReturnCount(_byCostTypeRows);
    }

    public List<string> GetListOfCostTypes() => ActionsHelper.ReturnAttributeValueFromACollectionOfWebElements(_byCostTypeNameInputFields, "title");

    public void SelectACostCategory()
    {
      this.ClickCostCategoryDropDown();
      ActionsHelper.Click(_byUndefinedCostCategoriesListItems, 0);
    }

    public void SelectDeleteOptionFromTheMoreMenuOnTheLastCostTypeRow()
    {
      int index = ActionsHelper.ReturnCount(_byMoreDelete) - 1;
      ActionsHelper.Click(_byMoreDelete, index);
    }

    public void SelectDuplicateOptionFromTheMoreMenuOnTheLastCostTypeRow()
    {
      int count = GetCostTypeRowsCount();
      int index = count - 1;
      ActionsHelper.Click(_byMoreDuplicate, index);
      WaitHelper.WaitUntilCountChanges(_byCostTypeRows, count);
    }

    #endregion // Methods
  }
}
