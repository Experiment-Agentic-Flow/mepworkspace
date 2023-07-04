using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.pricing.Pages;

namespace MEP.automation.pricing.Helper
{
  public class PricingHelper
  {
    private PickSuppliersPage _pickSuppliersPage;
    private PricingResultsPage _pricingResultsPage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;

    public PricingHelper(PickSuppliersPage pickSuppliersPage, PricingResultsPage pricingResultsPage, Spinners spinner, WaitHelper waitHelper)
    {
      _pickSuppliersPage = pickSuppliersPage;
      _pricingResultsPage = pricingResultsPage;
      _spinner = spinner;
      _waitHelper = waitHelper;
    }

    public void ApplyPriceSelections()
    {
      _pricingResultsPage.ClickApplySelectionsButton();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void GetPrices(string ordertype = "manual")
    {
      PickSuppliers(ordertype);
      SelectLowestPrice();
      ApplyPriceSelections();
    }

    public void PickSuppliers(string ordertype = "manual")
    {
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      var supplierCount = _pickSuppliersPage.ReturnNumberOfSuppliers();
      string supplierChoice;

      if (ordertype == "manual") supplierChoice = "Trimble Dev Testing - Distributor 3";
      else supplierChoice = "Trimble Dev Testing - Distributor 4";

      for (int i = 0; i < supplierCount; i++)
      {
        var supplierName = _pickSuppliersPage.ReturnSupplierName(i);

        if (supplierName == supplierChoice)
        {
          var checkboxIndex = i + 1;
          _pickSuppliersPage.ClickSupplierCheckbox(checkboxIndex);
          break;
        }
      }
    }

    public void SelectLowestPrice()
    {
      _pickSuppliersPage.ClickGetPrices();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _pricingResultsPage.WaitUntilStatusContainerVisible();
      _pricingResultsPage.WaitUntilStatusContainerInvisible();
      _pricingResultsPage.WaitUntilItemDescriptionVisible();
      _pricingResultsPage.ClickSelectLowestPriceButton();
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _waitHelper.PowerNap("medium");
    }
  }
}
