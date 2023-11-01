using MEP.automation.core;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Pages.Estimates
{
  public class EstimatesPage : BasePageModel
  {
    public EstimatesPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    private By _byCreateEstimateButton = By.Id("add-estimate");

    // IReadOnlyCollection<IWebElement>

    private IReadOnlyCollection<IWebElement> _moreButton => WebDriver.FindElements(By.CssSelector("button[id='Button']"));
    private IReadOnlyCollection<IWebElement> _moreDelete => WebDriver.FindElements(By.Id("bsdropdown-noroute-item-Delete"));
    private IReadOnlyCollection<IWebElement> _moreDuplicate => WebDriver.FindElements(By.Id("bsdropdown-noroute-item-Duplicate"));
 

    // Methods
    public void ClickCreateEstimateButton() => ActionsHelper.Click(_byCreateEstimateButton);
  }
}
