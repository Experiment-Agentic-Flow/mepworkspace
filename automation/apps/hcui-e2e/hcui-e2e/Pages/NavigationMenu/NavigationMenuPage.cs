using hcui_e2e.Pages.FavoritesLists;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.NavigationMenu
{
  public class NavigationMenuPage : BasePageModel
  {
    private FavoritesListsPage _newFavoritesListsPage;

    private By _byAsseblyLibraryLink = By.Id("menuAssemblies");
    private By _byCloseoutLink = By.Id("menuCloseout");
    private By _byEstimateLevelWorkBreakdownLink = By.Id("menuEstimateWBS");
    private By _byFinalPricingLink = By.Id("menuFinalPricing");
    private By _byGeneralExpensesLink = By.Id("menuGeneralExpenses");
    private By _byLaborLink = By.Id("menuLabor");
    private By _byMainMenu = By.Id("topNavigationHamburger");
    private By _byMyContentLink = By.Id("menuMycontent");
    private By _byFavoritesMenu = By.Id("menuFavorites");
    private By _byMySuppliersMenu = By.Id("menuMyDistributors");
    private By _byItemLibraryMenu = By.Id("menuItemLibrary");
    private By _byRentalEquipmentLink = By.Id("menuRentalEquipment");
    private By _bySubContractorsLink = By.Id("menuSubContractors");
    private By _bySummaryLink = By.CssSelector("#menuSummary");
    private By _byTakeoffLink = By.Id("menuEstimateTakeoff");
    private By _byTakeoffGraphicalLink = By.Id("menuGraphicalTakeoff");
    private By _byWorkBreakdownMenu = By.Id("menuCompanyWBS");

    public NavigationMenuPage(WebDriverManager WebDriverManager, FavoritesListsPage newFavoritesListsPage) : base(WebDriverManager)
    {
      _newFavoritesListsPage = newFavoritesListsPage;
    }

    public void ClickAssemblyLibraryLink()
    {
      if (_newFavoritesListsPage.IsMyContentMenuExpanded())
      {
        ActionsHelper.Click(_byAsseblyLibraryLink);
      }
      else
      {
        ClickMyContentLink();
        ActionsHelper.Click(_byAsseblyLibraryLink);
      }
    }

    public void ClickAssemblyLibraryMenu() => ActionsHelper.Click(_byAsseblyLibraryLink);

    public void ClickCloseoutLink()
    {
      ActionsHelper.Click(_byCloseoutLink);
    }

    public void ClickEstimateLevelWorkBreakdownLink() => ActionsHelper.Click(_byEstimateLevelWorkBreakdownLink);

    public void ClickFavoritesListsMenu()
    {
      ActionsHelper.MoveToElement(_byFavoritesMenu);
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byFavoritesMenu);
    }

    public void ClickFinalPricingLink()
    {
      ActionsHelper.Click(_byFinalPricingLink);
    }

    public void ClickGeneralExpensesLink()
    {
      ActionsHelper.Click(_byGeneralExpensesLink);
    }

    public void ClickLabourLink()
    {
      ActionsHelper.Click(_byLaborLink);
    }

    public void ClickMainMenu() => ActionsHelper.Click(_byMainMenu);

    public void ClickMyContentLink()
    {
      ActionsHelper.Click(_byMyContentLink);
    }

    public void ClickMySuppliersMenu()
    {
      ActionsHelper.MoveToElement(_byMySuppliersMenu);
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byMySuppliersMenu);
    }

    public void ClickNewItemLibraryMenu()
    {
      ActionsHelper.MoveToElement(_byItemLibraryMenu);
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byItemLibraryMenu);
    }

    public void ClickRentalEquipmentLink()
    {
      ActionsHelper.Click(_byRentalEquipmentLink);
    }

    public void ClickSubContractorsLink()
    {
      ActionsHelper.Click(_bySubContractorsLink);
    }

    public void ClickSummaryLink()
    {
      ActionsHelper.Click(_bySummaryLink);
      WaitHelper.WaitUntilElementIsVisible(By.Id("summary-download-bom"));
    }

    public void ClickTakeoffLink() => ActionsHelper.Click(_byTakeoffLink);

    public void ClickTakeoffGraphicalLink() => ActionsHelper.Click(_byTakeoffGraphicalLink);

    public void ClickWorkBreakdownMenu()
    {
      ActionsHelper.MoveToElement(_byWorkBreakdownMenu);
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byWorkBreakdownMenu);
    }

    public void WaitForAssemblyLibraryMenuToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byAsseblyLibraryLink);

    public void WaitForFavoritesListsMenuToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byFavoritesMenu);

    public void WaitForNewItemLibraryMenuToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byItemLibraryMenu);

    public void WaitForWorkBreakdownMenuToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byWorkBreakdownMenu);
  }
}
