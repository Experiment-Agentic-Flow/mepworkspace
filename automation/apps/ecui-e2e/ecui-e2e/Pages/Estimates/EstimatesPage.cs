using MEP.automation.core;
using MEP.automation.core.Pages;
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

    // IReadOnlyCollection<IWebElement> elements
    private IReadOnlyCollection<IWebElement> _moreButton => WebDriver.FindElements(By.CssSelector("button[id='Button']"));
    private IReadOnlyCollection<IWebElement> _moreDelete => WebDriver.FindElements(By.Id("bsdropdown-noroute-item-Delete"));
    private IReadOnlyCollection<IWebElement> _moreDuplicate => WebDriver.FindElements(By.Id("bsdropdown-noroute-item-Duplicate"));


    // IWebElement elements
    private IWebElement _createEstimateButton => WebDriver.FindElement(By.Id("add-estimate"));

    // Methods
    public void ClickCreateEstimateButton() => ActionsHelper.Click(_createEstimateButton);
  }
}
