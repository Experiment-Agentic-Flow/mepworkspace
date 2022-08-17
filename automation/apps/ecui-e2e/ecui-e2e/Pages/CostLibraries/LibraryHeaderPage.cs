using MEP.automation.core;
using MEP.automation.core.Pages;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Pages.CostLibraries
{
  public class LibraryHeaderPage : BasePageModel
  {
    public LibraryHeaderPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    private IWebElement _itemsRadioButton => WebDriver.FindElement(By.Id("itemsRadioButton"));

    public bool IsItemsRadioButtonSelected() => _itemsRadioButton.Selected;

    public void ClickItemsRadioButton() => ActionsHelper.Click(_itemsRadioButton);
  }
}
