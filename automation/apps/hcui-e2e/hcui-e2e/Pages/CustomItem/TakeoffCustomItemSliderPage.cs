using MEP.automation.core.Helpers;
using MEP.automation.core;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.CustomItem
{
  public class TakeoffCustomItemSliderPage : BasePageModel
  {
    private WaitHelper _waitHelper;
    public TakeoffCustomItemSliderPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _waitHelper = new WaitHelper(webDriverManager);
    }

    // By elements
    private By _byQuantityTextbox = By.CssSelector("#quantityInput > div > div.dx-texteditor-input-container > input");
    private By _byCommitButton = By.Id("submitButton");

    //Methods
    public void EnterQuantity(string quantity) => ActionsHelper.SendKeys(_byQuantityTextbox, quantity);
    public void ClickCommitButton() => ActionsHelper.Click(_byCommitButton);
  }
}
