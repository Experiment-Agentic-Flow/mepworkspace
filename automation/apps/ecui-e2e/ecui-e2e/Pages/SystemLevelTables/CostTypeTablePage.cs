using MEP.automation.core;
using MEP.automation.core.Pages;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using ecui_e2e.Pages.Common;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Pages.SystemLevelTables
{
  public class CostTypeTablePage : BasePageModel
  {
    public CostTypeTablePage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    private By _byAddButton = By.Id("Button");

    private By _bySnackBar = By.Id("snackbar-text");

    private By _byExistingCostTypeInputField = By.CssSelector("input[id*='costcategory-name']");

    private By _byMoreButtons = By.CssSelector("button[id*='cost-type-more-menu']");

    private By _byMoreButtonDropdownList = By.CssSelector("ul[id*='cost-type-more-menu']");

    private By _byCostTypeRows = By.CssSelector("row align-items-center w-100 ml-0");
    private IWebElement _addCostTypeButton => WebDriver.FindElement(_byAddButton);
    private IWebElement _newRowCostTypeInputField => WebDriver.FindElement(By.Id("costcategory-name-undefined"));

    private IReadOnlyCollection<IWebElement> _existingCostTypeInputField => WebDriver.FindElements(_byExistingCostTypeInputField);
    private IWebElement _newRowCostCategoryField => WebDriver.FindElement(By.Id("costtype-undefinedSel"));
    private IWebElement _snackBar => WebDriver.FindElement(_bySnackBar);
    private IReadOnlyCollection<IWebElement> _newlyAddedRowCostCategoryDropDownListItems => WebDriver.FindElements(By.CssSelector("ul[id='costtype-undefinedList'] a[class='dropdown-item useEllipses centerVertical']"));
    private IWebElement _newlyAddedCostCategoryDropDownListItems => _newlyAddedRowCostCategoryDropDownListItems.ElementAt(0);
    private IReadOnlyCollection<IWebElement> _moreButtons => WebDriver.FindElements(_byMoreButtons);
    private IWebElement _lastMoreButton => _moreButtons.Last();

    private IReadOnlyCollection<IWebElement> _deleteOptions => WebDriver.FindElements(By.Id("bsdropdown-noroute-item-Delete"));
    private IWebElement _lastDeleteOption => _deleteOptions.Last();
    private IReadOnlyCollection<IWebElement> _duplicateOptions => WebDriver.FindElements(By.Id("bsdropdown-noroute-item-Duplicate"));
    private IWebElement _lastDuplicateOption => _duplicateOptions.Last();


    public void WaitUntilAddCostTypeButtonIsVisible() => ActionsHelper.IsElementVisible(_byAddButton);
    public void WaitUntilSnackBarButtonIsVisible() => ActionsHelper.IsElementVisible(_bySnackBar, 10000);

    public void WaitUntilSnackBarButtonIsInvisible() => ActionsHelper.IsElementInvisible(_bySnackBar, 10000);

    public void WaitUntilMoreButtonIsVisible() => ActionsHelper.IsElementVisible(_byMoreButtons);
    public void WaitUntilMoreButtonListIsVisible() => ActionsHelper.IsElementVisible(_byMoreButtonDropdownList);
    public void ClickAddButton() => ActionsHelper.Click(_addCostTypeButton);

    public void EnterCostTypeName(string costTypeName)
    {
      ActionsHelper.SendKeys(_newRowCostTypeInputField, costTypeName);
    }

    public void PressTabKeyFromCostType()
    {
      _newRowCostTypeInputField.SendKeys(Keys.Tab);
    }

    public void SelectCostCategory()
    {
      _newRowCostCategoryField.Click();
      _newlyAddedCostCategoryDropDownListItems.Click();
    }
    public bool IsSnackbarDisplayed()
    {
      ActionsHelper.IsElementVisible(_bySnackBar, 10000);
      return ActionsHelper.IsElementDisplayed(_snackBar, 10000);
    }
    public string GetSnackBarText()
    {
      ActionsHelper.IsElementVisible(_bySnackBar);
      return ActionsHelper.ReturnText(_snackBar, _bySnackBar);
    }
    public string GenerateString()
    {
      string uuid = Guid.NewGuid().ToString();
      uuid = uuid.Substring(0, Math.Min(uuid.Length, 4));
      return uuid;
    }

    public string GetLastCostTypeText()
    {
      return ActionsHelper.ReturnAttributeValue(_existingCostTypeInputField.Last(), _byExistingCostTypeInputField, "title");
    }

    public void ClickMoreButtonForLastCostType()
    {
      this.WaitUntilMoreButtonIsVisible();
      _lastMoreButton.Click();
    }

    public void ClickDuplicateOptionForLastCostType()
    {
      _lastDuplicateOption.Click();
      Thread.Sleep(2000);
    }

    public void ClickDeleteOptionForLastCostType()
    {
      _lastDeleteOption.Click();
      this.WaitUntilSnackBarButtonIsVisible();
    }

    public void CreateNewCostType()
    {
      this.ClickAddButton();
      this.EnterCostTypeName(this.GenerateString());
      this.SelectCostCategory();
      this.WaitUntilSnackBarButtonIsVisible();
      this.WaitUntilSnackBarButtonIsInvisible();
    }

    public void AtleastTwoCostTypeRows()
    {
      int count = _existingCostTypeInputField.Count();
      if (count < 2)
      {
      for (int i = count; i < 2; i++)
        {
          this.CreateNewCostType();
        }
      }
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
