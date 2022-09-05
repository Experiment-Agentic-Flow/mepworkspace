using MEP.automation.core;
//using MEP.automation.core.Pages;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Pages.CostLibraries
{
  public class CostLibraryCreationWizardPage : BasePageModel
  {
    public CostLibraryCreationWizardPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    private By _byCostLibraryName = By.CssSelector("input[id='name']");

    private IWebElement _costLibraryName => WebDriver.FindElement(_byCostLibraryName);
    private IWebElement _createButton => WebDriver.FindElement(By.Id("createButton"));

    public void ClickCreateButton() => ActionsHelper.Click(_createButton);

    public string GetCostLibraryName()
    {
      return ActionsHelper.ReturnAttributeValue(_costLibraryName, _byCostLibraryName, "title");
    }

    public void EditCostLibraryName(string name)
    {
      WaitUntilCostLibraryNameIsNotBlank();
      ActionsHelper.ClearAndSendKeys(_costLibraryName, name);
    }

    public void WaitUntilCostLibraryNameIsNotBlank()
    {
      WaitHelper.WaitUntilElementAttributeValueIsNotEqual(_byCostLibraryName, "title", "");
    }
  }
}
