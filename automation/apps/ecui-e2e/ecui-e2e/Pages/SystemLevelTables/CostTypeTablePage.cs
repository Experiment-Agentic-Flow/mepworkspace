using MEP.automation.core;
using MEP.automation.core.Pages;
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
    private By _byExistingCostTypeInputField = By.CssSelector("input[id*='costcategory-name']");

    private IWebElement _addButton => WebDriver.FindElement(_byAddButton);
    private IWebElement _undefinedRowCostTypeName => WebDriver.FindElement(By.Id("costcategory-name-undefined"));
    private IReadOnlyCollection<IWebElement> _existingCostTypeInputField => WebDriver.FindElements(_byExistingCostTypeInputField);
    private IWebElement _undefinedRowCostCategory => WebDriver.FindElement(By.Id("costtype-undefinedSel"));
    private IReadOnlyCollection<IWebElement> _undefinedRowCostCategoriesListItems => WebDriver.FindElements(By.CssSelector("ul[id='costtype-undefinedList'] a[class='dropdown-item useEllipses centerVertical']"));
    private IWebElement _undefinedCostCategoriesListItems => _undefinedRowCostCategoriesListItems.ElementAt(0);
    private IWebElement _moreButton => WebDriver.FindElements(By.CssSelector("button[id*='cost-type-more-menu']")).Last();
    private IWebElement _moreDelete => WebDriver.FindElements(By.Id("bsdropdown-noroute-item-Delete")).Last();
    private IWebElement _moreDuplicate => WebDriver.FindElements(By.Id("bsdropdown-noroute-item-Duplicate")).Last();

    public void ClickAddButton() => ActionsHelper.Click(_addButton);
    public void EnterCostTypeName(string name) => ActionsHelper.SendKeys(_undefinedRowCostTypeName, name);
    public void ClickCostCategory()
    {
      _undefinedRowCostCategory.Click();
    }
    public void SelectCostCategory()
    {
      this.ClickCostCategory();
      _undefinedCostCategoriesListItems.Click();
    }
    public string GetLastCostTypeText()
    {
      return ActionsHelper.ReturnAttributeValue(_existingCostTypeInputField.Last(), _byExistingCostTypeInputField, "title");
    }
    public void ClickMoreButtonForLastCostType()
    {
      _moreButton.Click();
    }
    public void ClickDuplicateOptionForLastCostType()
    {
      _moreDuplicate.Click();
      Thread.Sleep(2000);
    }
    public void ClickDeleteOptionForLastCostType()
    {
      _moreDelete.Click();
    }
    public int GetCostTypeRowCount()
    {
      return _existingCostTypeInputField.Count();
    }
    public string[] GetCostTypeList()
    {
      IList<IWebElement> costTypeList = (IList<IWebElement>)_existingCostTypeInputField;
      List<string> CTName = new List<string>();
      foreach (IWebElement costType in costTypeList)
      {
        CTName.Add(costType.GetAttribute("title"));
      }
      return CTName.ToArray();
    }

  }
}
