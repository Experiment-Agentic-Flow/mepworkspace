using MEP.automation.core;
using MEP.automation.core.Pages;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Pages.NavigationMenu
{
  public class NavigationMenuPage : BasePageModel
  {
    public NavigationMenuPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    private IWebElement _costLibrariesLink => WebDriver.FindElement(By.Id("left-nav-menu-item-cost-library"));
    private IWebElement _estimatesLink => WebDriver.FindElement(By.Id("left-nav-menu-item-estimate"));
    private IWebElement _projectsLink => WebDriver.FindElement(By.Id("left-nav-menu-item-project"));

    public void ClickCostLibrariesLink() => ActionsHelper.Click(_costLibrariesLink);

    public void ClickEstimatesLink() => ActionsHelper.Click(_estimatesLink);

    public void ClickProjectsLink() => ActionsHelper.Click(_projectsLink);
  }
}
