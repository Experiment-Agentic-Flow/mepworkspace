using MEP.automation.core;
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

    #region // By Locators
    private By _byCostLibraryName = By.CssSelector("input[id='name']");
    private By _byCreateButton => By.Id("createButton");
    #endregion // By Locators

    #region // Methods

    public void ClickCreateButton() => ActionsHelper.Click(_byCreateButton);

    public string GetCostLibraryName()
    {
      return ActionsHelper.ReturnAttributeValue(_byCostLibraryName, "title");
    }

    public void EditCostLibraryName(string name)
    {
      WaitUntilCostLibraryNameIsNotBlank();
      ActionsHelper.Click(_byCostLibraryName);
      ActionsHelper.Clear(_byCostLibraryName);
      ActionsHelper.SendKeys(_byCostLibraryName, name);
    }

    public void WaitUntilCostLibraryNameIsNotBlank()
    {
      WaitHelper.WaitUntilElementAttributeValueIsNotEqual(_byCostLibraryName, "title", "");
    }
    #endregion // Methods
  }
}
