using MEP.automation.core;
using OpenQA.Selenium;
using System.Diagnostics;

namespace hcui_e2e.Pages.SupplierPricing
{
  public class PricingResult : BasePageModel
  {
    private By _selectLowestPriceButton = By.Id("selectLowestPriceButton");
    private By _byApplySelectionsButton = By.Id("btnApplySelections");
    private By _byPricingResultsGrid = By.Id("pricingResultsGrid");
    private By _bySelectedPriceCount = By.Id("selectedPriceCount");
    private By _byUpdatingPricesOverlay = By.Id("statusContainer");

    public PricingResult(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    public void ClickSelectLowestPriceButton() => ActionsHelper.Click(_selectLowestPriceButton);

    public void ClickApplySelectionsButton() => ActionsHelper.Click(_byApplySelectionsButton);

    public void IsPricingResultsGridVisible() => ActionsHelper.IsElementVisible(_byPricingResultsGrid);

    public void IsSelectedPriceCountVisible() => ActionsHelper.IsElementVisible(_bySelectedPriceCount);

    public void IsUpdatingPricesOverlayVisible() => ActionsHelper.IsElementVisible(_byUpdatingPricesOverlay);
  }
}
