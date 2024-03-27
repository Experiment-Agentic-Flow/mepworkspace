using System.Collections.Generic;
using System.IO;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.pricing.Pages;
using Newtonsoft.Json;

namespace MEP.automation.pricing.Helpers
{
  public class PricingHelper
  {
    private static List<PricingFields> _pricingDataAll;
    private PickSuppliersPage _pickSuppliersPage;
    private PricingFields _pricingFields;
    private PricingResultsPage _pricingResultsPage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;

    public PricingHelper(PickSuppliersPage pickSuppliersPage, PricingResultsPage pricingResultsPage,
                         Spinners spinner, WaitHelper waitHelper)
    {
      _pickSuppliersPage = pickSuppliersPage;
      _pricingResultsPage = pricingResultsPage;
      _spinner = spinner;
      _waitHelper = waitHelper;
      _pricingDataAll = JsonConvert.DeserializeObject<List<PricingFields>>(File.ReadAllText(@"TestData/PricingData/PricingData.json"));
      _pricingFields = _pricingDataAll[0];
    }

    public void ApplyPickedSuppliers(string ordertype = "manual")
    {
      _pickSuppliersPage.ClickGetPrices();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _pricingResultsPage.WaitUntilStatusContainerVisible();
      _pricingResultsPage.WaitUntilStatusContainerInvisible();
      if (ordertype == "manual" || ordertype == "erpsync") _pricingResultsPage.WaitUntilLowestPriceVisibleDist1();
      else _pricingResultsPage.WaitUntilLowestPriceVisibleDist2();
      _pricingResultsPage.WaitUntilLowestPriceIconVisible();
    }

    public void GetPrices(string ordertype = "manual")
    {
      PickSuppliers(ordertype);
      _pickSuppliersPage.ClickAlternatesSwitch();
      _pickSuppliersPage.WaitUntilAlternatesSwitchOnIsInvisible();
      _waitHelper.PowerNap("large");
      SelectLowestPrice(ordertype);
      _pricingResultsPage.ClickApplySelectionsButton();
    }

    public void PickSuppliers(string ordertype = "manual")
    {
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      var supplierCount = _pickSuppliersPage.ReturnNumberOfSuppliers();
      string supplierChoice;

      if (ordertype == "manual" || ordertype == "erpsync") supplierChoice = _pricingFields.ManualSupplierName;
      else supplierChoice = _pricingFields.DigitalSupplierName;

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

    public void SelectLowestPrice(string ordertype = "manual")
    {
      ApplyPickedSuppliers(ordertype);
      _pricingResultsPage.WaitUntilItemDescriptionVisible();
      _pricingResultsPage.ClickItemDescriptionSearch();
      _waitHelper.PowerNap("medium");
      _pricingResultsPage.ClickSelectLowestPriceButton();
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _waitHelper.PowerNap("medium");
    }
  }
}
