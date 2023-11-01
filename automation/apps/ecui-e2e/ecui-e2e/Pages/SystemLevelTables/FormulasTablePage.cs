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

    private By _byFormulaNames = By.CssSelector("div[id*='name']");
    private By _byMoreButton = By.CssSelector("button[id*='more']");
    private By _byMoreDelete = By.Id("bsdropdown-noroute-item-Delete");
    private By _byFormulaRows = By.CssSelector("div[class='row align-items-center w-100 formula-rows pl-2 pr-2']");
    private By _byMoreEdit = By.Id("bsdropdown-noroute-item-Edit");
    private By _byAddButton = By.Id("add-itemButton");

  //  private IReadOnlyCollection<IWebElement> _formulaNames => WebDriver.FindElements(_byFormulaNames);
    private IReadOnlyCollection<IWebElement> _moreDelete => WebDriver.FindElements(_byMoreDelete);

    public void ClickAddButton() => ActionsHelper.Click(_byAddButton);
    public List<string> GetListOfFormulas() => ActionsHelper.ReturnAttributeValueFromACollectionOfWebElements(_byFormulaNames, "title");
    public void WaitUntilVisibilityOfAllFormulaNames() => WaitHelper.WaitUntilVisibilityOfAllElementsLocatedBy(_byFormulaNames);
    public void ClickMoreDeleteByFormulaName(string formulaName)
    {
      var deleteOption = By.XPath("//div[@class='row']/div[@class='col-10 pl-2 useEllipses' and @title='" + formulaName + "']/ancestor::div[3]/div[2]/more-menu/div/ul/li[3]");
      ActionsHelper.Click(deleteOption);
    }
    public void ClickMoreButtonByFormulaName(string formulaName)
    {
      var moreButton = By.XPath("//div[@class='row']/div[@class='col-10 pl-2 useEllipses' and @title='" + formulaName + "']/ancestor::div[3]/div[2]/more-menu");
      ActionsHelper.Click(moreButton);
    }
    public void ClickMoreEditByFormulaName(string formulaName)
    {
      var editOption = By.XPath("//div[@class='row']/div[@class='col-10 pl-2 useEllipses' and @title='" + formulaName + "']/ancestor::div[3]/div[2]/more-menu/div/ul/li[1]");
      ActionsHelper.Click(editOption);
    }
    public void ClickMoreButtonByIndex(int index)
    {
      ActionsHelper.Click(_byMoreButton, index);
    }
    public void ClickMoreEditByIndex(int index)
    {
      ActionsHelper.Click(_byMoreEdit, index);
    }
    public int GetSystemFormulasCount()
    {
      return ActionsHelper.ReturnCount(_byFormulaNames);
    }
    public void WaitUntilFormulaRowCountChanges(int countBeforeTheChangeWasMade) => WaitHelper.WaitUntilCountChanges(_byFormulaRows, countBeforeTheChangeWasMade);
    public void ClickFormulaRowByIndex(int index) => ActionsHelper.ClickByIndex(_formulaNames, index);
  }
}
