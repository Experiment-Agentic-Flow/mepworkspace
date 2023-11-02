using MEP.automation.core;
using OpenQA.Selenium;

namespace ecui_e2e.Pages.CostLibraries
{
  public class CostLibrariesPage : BasePageModel
  {
    public CostLibrariesPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    private By _byAddCostLibraryButton = By.Id("add-cost-libraryButton");
    private By _byCostLibraryCardNames = By.Id("cost-library-card-name");
    private By _byCostLibraryCards = By.Id("cost-library-tile-view-card");

    private IReadOnlyCollection<IWebElement> _costLibraryCardNames => WebDriver.FindElements(_byCostLibraryCardNames);

    public void WaitUntilAddCostLibraryButtonIsVisible() => ActionsHelper.IsElementVisible(_byAddCostLibraryButton);

    public void ClickAddCostLibraryButton() => ActionsHelper.Click(_byAddCostLibraryButton);

    public List<string> GetListOfCostLibraries() => ActionsHelper.ReturnTextFromWebElementsCollection(_byCostLibraryCardNames);

    public void ClickCostLibraryCardByIndex(int index) => ActionsHelper.Click(_byCostLibraryCards, index);

  }
}
