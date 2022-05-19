using MEP.automation.core;
using MEP.automation.core.Pages;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.CustomItem
{
  public class CustomItemPage : BasePageModel
  {
    private IWebElement _createItemButton => WebDriver.FindElement(By.Id("secondaryButtonContainer"));
    public CustomItemPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }
    public void ClickCreateButton() => ActionsHelper.Click(_createItemButton);
  }
}
