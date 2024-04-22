using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.pricing.Pages;
using Newtonsoft.Json;
using sxui_e2e.Pages;
using sxui_e2e.TestData.PricingData;
using System.Collections.Generic;
using System.IO;

namespace sxui_e2e.Helper
{
  public class PricingHelper
  {
    private static List<PricingFields> _pricingDataAll;
    private BOMDetailPage _bOMDetailPage;
    private PickSuppliersPage _pickSuppliersPage;
    private PricingFields _pricingFields;
    private PricingResultsPage _pricingResultsPage;
    private Spinners _spinners;
    private Toast _toast;
    private WaitHelper _waitHelper;

    public PricingHelper(PickSuppliersPage pickSuppliersPage, PricingResultsPage pricingResultsPage,
                         Spinners spinner, WaitHelper waitHelper, BOMDetailPage bOMDetailPage, Toast toast)
    {
      _pickSuppliersPage = pickSuppliersPage;
      _pricingResultsPage = pricingResultsPage;
      _spinners = spinner;
      _waitHelper = waitHelper;
      _pricingDataAll = JsonConvert.DeserializeObject<List<PricingFields>>(File.ReadAllText(@"TestData/PricingData/PricingData.json"));
      _pricingFields = _pricingDataAll[0];
      _bOMDetailPage = bOMDetailPage;
      _toast = toast;
    }

    public void ApplyPickedSuppliers(string ordertype = "manual")
    {
      _pickSuppliersPage.ClickGetPrices();
      _spinners.WaitForBigBlueSpinnerToBeInvisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _pricingResultsPage.WaitUntilStatusContainerVisible();
      _pricingResultsPage.WaitUntilStatusContainerInvisible();

      switch (ordertype)
      {
        case "manual":
        case "erpsync":
          _pricingResultsPage.WaitUntilLowestPriceVisible("SX - Test Distributor - Manual ($)");
          break;

        case "sysque":
          _pricingResultsPage.WaitUntilLowestPriceVisible("AVERAGE MARKET PRICE - ELECTRICAL ($)");
          break;

        case "digital":
          _pricingResultsPage.WaitUntilLowestPriceVisible("SX - Test Distributor - Digital/Boomi ($)");
          break;
      }
      _pricingResultsPage.WaitUntilLowestPriceIconVisible();
    }

    public void GetPrices(string ordertype = "manual")
    {
      PickSuppliers(ordertype);
      _pickSuppliersPage.ClickAlternatesSwitch();
      _pickSuppliersPage.WaitUntilAlternatesSwitchOnIsInvisible();
      _waitHelper.PowerNap("large");
      RunGetPricesAndSelectLowestPrice(ordertype);
      _pricingResultsPage.ClickApplySelectionsButton();
    }

    public void PickSuppliers(string ordertype = "manual")
    {
      _spinners.WaitForBigBlueSpinnerToBeInvisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      var supplierCount = _pickSuppliersPage.ReturnNumberOfSuppliers();
      string supplierChoice;

      switch (ordertype)
      {
        case "manual":
        case "erpsync":
          supplierChoice = _pricingFields.ManualSupplierName;
          break;

        case "sysque":
          supplierChoice = _pricingFields.SysqueSupplierName;
          break;

        default:
          supplierChoice = _pricingFields.DigitalSupplierName;
          break;
      }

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

    public void RunGetPricesAndSelectLowestPrice(string ordertype = "manual")
    {
      ApplyPickedSuppliers(ordertype);
      _pricingResultsPage.WaitUntilItemDescriptionVisible();
      _pricingResultsPage.ClickItemDescriptionSearch();
      _waitHelper.PowerNap("medium");
      _pricingResultsPage.ClickSelectLowestPriceButton();
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _waitHelper.PowerNap("medium");
    }

    public void WaitForBOMUpdate()
    {
      _bOMDetailPage.WaitUntilUpdatingPricingPopupVisible();
      _bOMDetailPage.WaitUntilUpdatingPricingPopupInvisible();
      _spinners.WaitForBigBlueSpinnerToBeInvisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _spinners.WaitForBigBlueSpinnerToBeInvisible();
    }

    public void ApplySelections()
    {
      _pricingResultsPage.ClickApplySelectionsButton();
      WaitForBOMUpdate();
      _toast.WaitForToastSuccessToBeVisible();
    }
  }
}
