using MEP.automation.core;
using MEP.automation.core.Pages;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Pages.Common
{
  public class SnackbarPage : BasePageModel
  {
    public SnackbarPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    private By _bySnackbar = By.Id("snackbar");
    private By _bySnackbarText = By.Id("snackbar-text");

    private IWebElement _snackbar => WebDriver.FindElement(_bySnackbar);
    private IWebElement _snackbarText => WebDriver.FindElement(_bySnackbarText);
    private IWebElement _snackbarUndo => WebDriver.FindElement(By.Id("snackbar-btn-txt"));

    public void WaitForSnackbarToBeVisible() => ActionsHelper.IsElementVisible(_bySnackbar);

    public void WaitForSnackbarToBeInvisible() => ActionsHelper.IsElementInvisible(_bySnackbar);

    public string GetSnackbarText()
    {
      WaitForSnackbarToBeVisible();
      return ActionsHelper.ReturnText(_snackbarText, _bySnackbarText);
    }
  }
}
