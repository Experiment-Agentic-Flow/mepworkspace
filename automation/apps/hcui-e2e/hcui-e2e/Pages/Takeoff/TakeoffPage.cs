using MEP.automation.core;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Text;

namespace hcui_e2e.Pages.Takeoff
{
  public class TakeoffPage : BasePageModel
  {
    public TakeoffPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }
    private By _byBigBlueSpinner = By.CssSelector("[style=\"height: 96px; width: 96px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]");
    private By _byTinyBlueSpinner = By.CssSelector("[style=\"height: 48px; width: 48px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]");
    public void WaitForBigBlueSpinnerSpinnerToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byBigBlueSpinner);
    public void WaitForSmallBlueSpinnerToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byTinyBlueSpinner);
    public void WaitForSpinnerLoad()
    {
      WaitForBigBlueSpinnerSpinnerToBeInvisible();
      WaitForSmallBlueSpinnerToBeInvisible();
      WaitHelper.WaitUntilUrlContains("/estimate-takeoff");
    }
  }
}
