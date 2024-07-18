using MEP.automation.core;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.SupplierPricing
{
  public class PricingResult : BasePageModel
  {
    private By _byAlternateIcon = By.Id("alternateIcon");
    private By _byAlternatePriceCell = By.CssSelector("[data-test-field = 'ELLIOTT ELECTRIC SUPPLY'][data-test-row =\"2\"]");
    private By _byApplySelectionsButton = By.Id("btnApplySelections");
    private By _byClickSearchBox = By.CssSelector("[aria-label=\"Search box\"]");
    private By _byLowestPriceIcon = By.CssSelector("div[title='Lowest Price']");
    private By _bySelectedPriceCount = By.Id("selectedPriceCount");
    private By _bySelectLowestPriceButton = By.Id("selectLowestPriceButton");

    public PricingResult(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    public void ClickAlternatePriceCell() => ActionsHelper.Click(_byAlternatePriceCell);

    public void ClickApplySelectionsButton() => ActionsHelper.Click(_byApplySelectionsButton);

    public void ClickSearchBox() => ActionsHelper.Click(_byClickSearchBox);

    public void ClickSelectLowestPriceButton() => ActionsHelper.Click(_bySelectLowestPriceButton);

    public void IsAlternateIconVisible() => ActionsHelper.IsElementVisible(_byAlternateIcon);

    public void IsLowestPriceIconVisible() => ActionsHelper.IsElementVisible(_byLowestPriceIcon);

    public void IsSelectedPriceCountVisible() => ActionsHelper.IsElementVisible(_bySelectedPriceCount);
  }
}
