using MEP.automation.core;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Pages.SystemLevelTables
{
  public class FormulasTablePage : BasePageModel
  {
    public FormulasTablePage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    // IWebElement elements
    private By _byFormulaNameText = By.CssSelector("div[id*='name']");
    private By _byMoreButton = By.CssSelector("button[id*='more']");
    private IWebElement _addButton => WebDriver.FindElement(By.Id("add-itemButton"));
    private IReadOnlyCollection<IWebElement> _formulaNameText => WebDriver.FindElements(_byFormulaNameText);
    private IReadOnlyCollection<IWebElement> _moreButton => WebDriver.FindElements(_byMoreButton);
    private IWebElement _moreDelete => WebDriver.FindElement(By.Id("bsdropdown-noroute-item-Delete"));

    public void ClickAddButton() => ActionsHelper.Click(_addButton);
    public List<string> GetListOfFormulas() => ActionsHelper.ReturnAttributeValues(_formulaNameText, _byFormulaNameText, "title");
    public void WaitUntilFormulaNameIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byFormulaNameText);
    public void ClickSpecifiedMoreDelete(string formulaName)
    {
      var title = formulaName;
      var formulaRow = By.XPath("//div[@class='row']/div[@class='col-10 pl-2 useEllipses' and @title='" + title + "']/ancestor::div[3]/div[2]/more-menu/div/ul/li[2]");
      ActionsHelper.Click(formulaRow);
    }
    public void ClickSpecifiedMoreButton(string formulaName)
    {
      var title = formulaName;
      var formulaRow = By.XPath("//div[@class='row']/div[@class='col-10 pl-2 useEllipses' and @title='" + title + "']/ancestor::div[3]/div[2]/more-menu");
      ActionsHelper.Click(formulaRow);
    }
    public void ClickSpecifiedMoreEdit(string formulaName)
    {
      var title = formulaName;
      var formulaRow = By.XPath("//div[@class='row']/div[@class='col-10 pl-2 useEllipses' and @title='" + title + "']/ancestor::div[3]/div[2]/more-menu/div/ul/li[1]");
      ActionsHelper.Click(formulaRow);
    }
    public int GetFormulaRowsCount()
    {
      return _formulaNameText.Count();
    }
    public void WaitUntilFormulaRowCountChanges()
    {
      int count = GetFormulaRowsCount();
      WaitHelper.WaitUntilCountChanges(_byFormulaNameText, count);
    }
  }
}
