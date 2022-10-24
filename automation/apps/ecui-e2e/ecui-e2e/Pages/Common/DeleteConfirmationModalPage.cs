using MEP.automation.core;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Pages.Common
{
  public class DeleteConfirmationModalPage : BasePageModel
  {
    public DeleteConfirmationModalPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    private IWebElement _modal => WebDriver.FindElement(By.CssSelector("div[id*='DeleteConfirmModal' i][class='modal-content flex-column']"));

    public bool IsDeleteConfirmModalDisplayed() => _modal.Displayed;
  }
}
