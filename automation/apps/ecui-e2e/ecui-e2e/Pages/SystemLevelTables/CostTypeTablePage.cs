using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using ecui_e2e.Helper.CostLibraries;
using ecui_e2e.Pages.Common;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using ecui_e2e.Helper.Common;

namespace ecui_e2e.Pages.SystemLevelTables
{
  public class CostTypeTablePage : BasePageModel
  {
    public CostTypeTablePage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    private By _byAddButton = By.Id("Button");
    private By _byCostTypeNameInputFields = By.CssSelector("input[id*='costcategory-name']");
    private By _byCostTypeRows = By.CssSelector("twineworkspace-cost-type-row[id='costcategory']");
    private By _byUndefinedRowCostTypeName = By.Id("costcategory-name-undefined");

    private IReadOnlyCollection<IWebElement> _costTypeNameInputFields => WebDriver.FindElements(_byCostTypeNameInputFields);
    private IReadOnlyCollection<IWebElement> _costTypeRows => WebDriver.FindElements(_byCostTypeRows);
    private IReadOnlyCollection<IWebElement> _undefinedRowCostCategoriesListItems => WebDriver.FindElements(By.CssSelector("ul[id='costtype-undefinedList'] a[class='dropdown-item useEllipses centerVertical']"));


    private IWebElement _addButton => WebDriver.FindElement(_byAddButton);
    private IWebElement _undefinedRowCostTypeName => WebDriver.FindElement(By.Id("costcategory-name-undefined"));
    private IWebElement _undefinedRowCostCategory => WebDriver.FindElement(By.Id("costtype-undefinedSel"));
    private IWebElement _undefinedCostCategoriesListItems => _undefinedRowCostCategoriesListItems.ElementAt(0);
    private IWebElement _moreButton => WebDriver.FindElements(By.CssSelector("button[id*='cost-type-more-menu']")).Last();
    private IWebElement _moreDelete => WebDriver.FindElements(By.Id("bsdropdown-noroute-item-Delete")).Last();
    private IWebElement _moreDuplicate => WebDriver.FindElements(By.Id("bsdropdown-noroute-item-Duplicate")).Last();

    public void ClickAddButton() => ActionsHelper.Click(_addButton);
    public void EnterCostTypeNameForTheUndefinedRow(string name) => ActionsHelper.SendKeys(_byUndefinedRowCostTypeName, name);
    public void ClickCostCategoryDropDown()
    {
      _undefinedRowCostCategory.Click();
    }
    public void SelectACostCategory()
    {
      this.ClickCostCategoryDropDown();
      _undefinedCostCategoriesListItems.Click();
    }
    public string GetCostTypeNameFromTheLastCostTypeRow()
    {
      return ActionsHelper.ReturnAttributeValue(_costTypeNameInputFields.Last(), _byCostTypeNameInputFields, "title");
    }
    public void ClickMoreButtonOnTheLastCostTypeRow()
    {
      _moreButton.Click();
    }
    public void SelectDuplicateOptionFromTheMoreMenuOnTheLastCostTypeRow()
    {
      int count = GetCostTypeRowsCount();
      _moreDuplicate.Click();
      WaitHelper.WaitUntilCountChanges(_byCostTypeRows, count);
    }
    public void SelectDeleteOptionFromTheMoreMenuOnTheLastCostTypeRow()
    {
      _moreDelete.Click();
    }
    public int GetCostTypeRowsCount()
    {
      return ActionsHelper.ReturnCount(_byCostTypeRows);
    }

    public List<string> GetListOfCostTypes() => ActionsHelper.ReturnAttributeValues(_costTypeNameInputFields, _byCostTypeNameInputFields, "title");

  }
}
