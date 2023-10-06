using System.Collections.Generic;
using System.IO;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.pricing.Pages;
using MEP.automation.pricing.TestData;
using Newtonsoft.Json;

namespace MEP.automation.pricing.Helper
{
  public class PricingHelper
  {
    private static List<PricingFields> _pricingDataAll;
    private PickSuppliersPage _pickSuppliersPage;
    private PricingFields _pricingFields;
    private PricingResultsPage _pricingResultsPage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;

    public PricingHelper(PickSuppliersPage pickSuppliersPage, PricingResultsPage pricingResultsPage, Spinners spinner, WaitHelper waitHelper,
                        WebDriverManager webDriverManager)
    {
      _pickSuppliersPage = pickSuppliersPage;
      _pricingResultsPage = pricingResultsPage;
      _spinner = spinner;
      _waitHelper = waitHelper;
      _pricingDataAll = JsonConvert.DeserializeObject<List<PricingFields>>(File.ReadAllText(@"TestData/PricingData.json"));
      _pricingFields = _pricingDataAll[0];
      _webDriverManager = webDriverManager;
    }

    public void ApplyPickedSuppliers()
    {
      _pickSuppliersPage.ClickGetPrices();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _pricingResultsPage.WaitUntilStatusContainerVisible();
      _pricingResultsPage.WaitUntilStatusContainerInvisible();
      _pricingResultsPage.WaitUntilLowestPriceVisible();
      _pricingResultsPage.WaitUntilLowestPriceIconVisible();
    }

    public void ApplyPriceSelections()
    {
      _pricingResultsPage.ClickApplySelectionsButton();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
    }

    public void GetPrices(string ordertype = "manual")
    {
      PickSuppliers(ordertype);
      _pickSuppliersPage.ClickAlternatesSwitch();
      _pickSuppliersPage.WaitUntilAlternatesSwitchOffVisible();
      //_waitHelper.PowerNap("large");
      SelectLowestPrice();
      ApplyPriceSelections();
    }

    public void PickSuppliers(string ordertype = "manual")
    {
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      var supplierCount = _pickSuppliersPage.ReturnNumberOfSuppliers();
      string supplierChoice;

      if (ordertype == "manual") supplierChoice = _pricingFields.ManualSupplierName;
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

    public void SelectLowestPrice()
    {
      ApplyPickedSuppliers();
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
