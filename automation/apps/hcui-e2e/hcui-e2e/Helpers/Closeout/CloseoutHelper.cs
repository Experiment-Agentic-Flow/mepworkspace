using hcui_e2e.Pages.Closeout;
using hcui_e2e.Pages.NavigationMenu;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using Xunit;

namespace hcui_e2e.Helpers.AuditTrail
{
  public class CloseoutHelper
  {
    private CloseoutPage _closeoutPage;
    private NavigationMenuPage _navigationMenuPage;
    private NavigationHelper _navigationHelper;
    private EstimateLineItemData _AddRentalEquipmentData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"../../../TestData/CloseoutData.json"))[0];
    private EstimateLineItemData _EditRentalEquipmentData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"../../../TestData/CloseoutData.json"))[2];

    public CloseoutHelper(CloseoutPage closeoutPage, NavigationMenuPage navigationMenuPage, NavigationHelper navigationHelper)
    {
      _closeoutPage = closeoutPage;
      _navigationMenuPage = navigationMenuPage;
      _navigationHelper = navigationHelper;
    }

    public void AddRentalItemData()
    {
      StepsToAddRentalEquipment(_AddRentalEquipmentData);
    }

    public void EditRentalEquipmentData()
    {
      StepsToEditARentalEquipment(_EditRentalEquipmentData);
      _closeoutPage.ClickTotal();
    }

    public void NavigateToFinalPricingPage()
    {
      _navigationMenuPage.ClickFinalPricingLink();
      Assert.Equal(_navigationHelper.GetExpectedUrl("/estimate-closeout/final-pricing"), _navigationHelper.GetCurrentUrl());
      _closeoutPage.IsDownloadEstimateButtonVisible();
    }

    public void StepsToSelectRateFromDropdown(int index, string ratetype)
    {
      _closeoutPage.ClickRateType();
      _closeoutPage.ClickRateDropdownByIndex(index);
      _closeoutPage.SelectOptionFromDropdown(ratetype);
    }

    private void StepsToAddRentalEquipment(EstimateLineItemData addEstimateLineItemData)
    {
      _closeoutPage.EnterEquipmentName(addEstimateLineItemData.Equipment);
      _closeoutPage.EnterQuantity(addEstimateLineItemData.Quantity);
      _closeoutPage.EnterRentalLength(addEstimateLineItemData.RentalLength);
      _closeoutPage.EnterRentalRate(addEstimateLineItemData.RentalRate);
      _closeoutPage.EnterTax(addEstimateLineItemData.Tax);
      _closeoutPage.EnterOverhead(addEstimateLineItemData.Overhead);
      _closeoutPage.EnterMarkup(addEstimateLineItemData.Markup);
    }

    private void StepsToEditARentalEquipment(EstimateLineItemData editEstimateLineItemData)
    {
      _closeoutPage.EnterEquipmentName(editEstimateLineItemData.Equipment);
      _closeoutPage.EnterQuantity(editEstimateLineItemData.Quantity);
      _closeoutPage.EnterRentalLength(editEstimateLineItemData.RentalLength);
      StepsToSelectRateFromDropdown(0, editEstimateLineItemData.RateType);
      _closeoutPage.EnterRentalRate(editEstimateLineItemData.RentalRate);
      _closeoutPage.EnterTax(editEstimateLineItemData.Tax);
      _closeoutPage.EnterOverhead(editEstimateLineItemData.Overhead);
      _closeoutPage.EnterMarkup(editEstimateLineItemData.Markup);
    }
  }
}
