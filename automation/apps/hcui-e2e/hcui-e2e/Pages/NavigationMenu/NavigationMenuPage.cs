using MEP.automation.core;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.NavigationMenu
{
  public class NavigationMenuPage : BasePageModel
  {
    private By _byAsseblyLibraryLink = By.Id("menuAssemblies");
    private By _byCloseoutLink = By.CssSelector("#menuCloseout");
    private By _byLaborLink = By.Id("menuLabor");
    private By _byMyContentLink = By.Id("menuMycontent");
    private By _bySummaryLink = By.CssSelector("#menuSummary");

    public NavigationMenuPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    public void ClickAssemblyLibraryLink()
    { 
      ClickMyContentLink();
      ActionsHelper.Click(_byAsseblyLibraryLink);
    }

    public void ClickCloseoutLink()
    {
      ActionsHelper.Click(_byCloseoutLink);
    }

    public void ClickLabourLink()
    {
      ActionsHelper.Click(_byLaborLink);
      WaitHelper.WaitUntilElementIsVisible(By.Id("crewRateBtn"));
    }

    public void ClickMyContentLink()
    {
      ActionsHelper.Click(_byMyContentLink);
    }

    public void ClickSummaryLink()
    {
      ActionsHelper.Click(_bySummaryLink);
      WaitHelper.WaitUntilElementIsVisible(By.Id("summary-download-bom"));
    }
  }
}
