using MEP.automation.core;
using MEP.automation.core.Pages;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Pages.SystemLevelTables
{
  public class WBSCreationWizardPage: BasePageModel
  {
    public WBSCreationWizardPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    private By _byWBSName = By.Id("name");

    private IWebElement _wbsName => WebDriver.FindElement(_byWBSName);
    private IWebElement _createButton => WebDriver.FindElement(By.Id("createButton"));

    public void ClickCreateButton() => ActionsHelper.Click(_createButton);

    public string GetWBSName()
    {
      Thread.Sleep(10000);
      WaitHelper.WaitUntilElementAttributeValueIsNotEqual(_byWBSName, "title", "");
      return ActionsHelper.ReturnAttributeValue(_wbsName, _byWBSName, "title");
    }
  }
}
