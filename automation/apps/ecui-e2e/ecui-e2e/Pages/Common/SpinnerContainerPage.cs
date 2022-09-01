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
  public class SpinnerContainerPage : BasePageModel
  {
    public SpinnerContainerPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    private By _bySpinner = By.ClassName("spinner-container");

    private IWebElement _spinner => WebDriver.FindElement(_bySpinner);

    public void WaitForSpinnerToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_bySpinner);

    public void WaitForSpinnerToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_bySpinner);

    public bool IsSpinnerVisible() => ActionsHelper.IsElementVisible(_bySpinner, 1000);
  }
}
