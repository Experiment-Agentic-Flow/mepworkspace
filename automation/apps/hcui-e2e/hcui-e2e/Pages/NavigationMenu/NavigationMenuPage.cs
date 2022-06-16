using MEP.automation.core;
using MEP.automation.core.Pages;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Text;

namespace hcui_e2e.Pages.NavigationMenu
{
  public class NavigationMenuPage : BasePageModel
  {
    private IWebElement _leftSideBar => WebDriver.FindElement(By.Id("left-sidebar"));
    private IWebElement _summaryLink => _leftSideBar.FindElement(By.XPath("//*[text()='Summary']"));
    private IWebElement _closeoutLink => _leftSideBar.FindElement(By.XPath("//*[text() ='Closeout ']"));
    private IWebElement _labourLink => _leftSideBar.FindElement(By.Id("menuLabor"));
    public NavigationMenuPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }
    public void ClickSummaryLink() => ActionsHelper.Click(_summaryLink);
    public void ClickCloseoutLink() => ActionsHelper.Click(_closeoutLink);
    public void ClickLabourLink() => ActionsHelper.Click(_labourLink);


      }
}
