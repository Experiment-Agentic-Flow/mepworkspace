using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ctui_e2e.Pages.AssemblyBuilder
{
  public class AssemblyBuilderPage : BasePageModel
  {
    public AssemblyBuilderPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }
    //By Locators
    private By _bySaveAssemblyButton = By.Id("saveAssemblyButton");
    private By _byCloseAssemblyButton = By.Id("closeAssemblyButton");
    private By _bySearchItemButton = By.Id("btnSearch");
    private By _byAddItemButton = By.Id("add-search-item");
    private By _byContentSearchInput = By.Id("contentSearchInput");
    private By _byAssemblyNameInput = By.Id("assemblyName");
    private By _byItemDescription = By.CssSelector("[data-test-field='itemDescription']");
    private By _byContentSearchSpinner = By.XPath("//div[@id='content-search-view']/div[@class='mep-spinner']");
    private By _byTinyBlueSpinner = By.CssSelector("[style=\"height: 48px; width: 48px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]");
    private By _byAssemblyDescription = By.CssSelector("[data-test-field=\"assetName\"]");
    //Methods
    public void ClickSaveAssembly() => ActionsHelper.Click(_bySaveAssemblyButton);
    public void ClickCloseAssembly() => ActionsHelper.Click(_byCloseAssemblyButton);
    public void ClickSearchItem() => ActionsHelper.Click(_bySearchItemButton);
    public void ClickAddItem() => ActionsHelper.Click(_byAddItemButton);
    public void ClickContentSearchInput() => ActionsHelper.Click(_byContentSearchInput);
    public void ClickAssemblyNameInput() => ActionsHelper.Click(_byAssemblyNameInput);
    public void WaitUntilContentSearchSpinnerIsNotVisible() => WaitHelper.WaitUntilElementIsInvisible(_byContentSearchSpinner);
    public void WaitForTinyBlueSpinnerToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byTinyBlueSpinner);
    public void InsertAssemblyName(string assemblyName)
    {
      ClickAssemblyNameInput();
      ActionsHelper.SendKeys(_byAssemblyNameInput, assemblyName);
    }
    public void SearchItem(string itemName)
    {
      WaitHelper.WaitUntilUrlContains("assembly-builder");
      ClickContentSearchInput();
      ActionsHelper.SendKeys(_byContentSearchInput, itemName);
      ClickSearchItem();
    }
    public void SelectItemByDescription(string itemName)
    {
      ActionsHelper.ClickOnEqualText(_byItemDescription, itemName);
    }
    public string ReturnTextForAssemblyName() => ActionsHelper.ReturnText(_byAssemblyDescription);

  }
}
