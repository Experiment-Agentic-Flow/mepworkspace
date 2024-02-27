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
  public class RentalEquipmentHelper
  {
    private RentalEquipmentPage _rentalEquipmentPage;
    private NavigationMenuPage _navigationMenuPage;
    private NavigationHelper _navigationHelper;
    private WaitHelper _waitHelper;
    private EstimateLineItemData _addRentalEquipmentData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"../../../TestData/CloseoutData.json"))[0];
    private EstimateLineItemData _editRentalEquipmentData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"../../../TestData/CloseoutData.json"))[2];

    public RentalEquipmentHelper(RentalEquipmentPage rentalEquipmentPage, NavigationMenuPage navigationMenuPage, NavigationHelper navigationHelper, WaitHelper waitHelper)
    {
      _rentalEquipmentPage = rentalEquipmentPage;
      _navigationMenuPage = navigationMenuPage;
      _navigationHelper = navigationHelper;
      _waitHelper = waitHelper;
    }

    public void AddRentalItemData()
    {
      StepsToAddRentalEquipment(_addRentalEquipmentData);
    }

    public void EditRentalEquipmentData()
    {
      StepsToEditARentalEquipment(_editRentalEquipmentData);
    }

    public void NavigateToFinalPricingPage()
    {
      _navigationMenuPage.ClickFinalPricingLink();
      Assert.Equal(_navigationHelper.GetExpectedUrl("/estimate-closeout/final-pricing"), _navigationHelper.GetCurrentUrl());
    }

    public void StepsToSelectRateFromDropdown(int index, string ratetype)
    {
      _rentalEquipmentPage.ClickRateType();
      _rentalEquipmentPage.ClickRateDropdownByIndex(index);
      _rentalEquipmentPage.SelectOptionFromDropdown(ratetype);
    }

    private void StepsToAddRentalEquipment(EstimateLineItemData addEstimateLineItemData)
    {
      _rentalEquipmentPage.EnterEquipmentName(addEstimateLineItemData.Equipment);
      _rentalEquipmentPage.EnterQuantity(addEstimateLineItemData.Quantity);
      _rentalEquipmentPage.EnterRentalLength(addEstimateLineItemData.RentalLength);
      _rentalEquipmentPage.EnterRentalRate(addEstimateLineItemData.RentalRate);
      _rentalEquipmentPage.EnterTax(addEstimateLineItemData.Tax);
      _rentalEquipmentPage.EnterOverhead(addEstimateLineItemData.Overhead);
      _rentalEquipmentPage.EnterMarkup(addEstimateLineItemData.Markup);
    }

    private void StepsToEditARentalEquipment(EstimateLineItemData editEstimateLineItemData)
    {
      _waitHelper.PowerNap();
      _rentalEquipmentPage.EditEquipmentName(editEstimateLineItemData.Equipment);
      _rentalEquipmentPage.EnterQuantity(editEstimateLineItemData.Quantity);
      _rentalEquipmentPage.EnterRentalLength(editEstimateLineItemData.RentalLength);
      StepsToSelectRateFromDropdown(0, editEstimateLineItemData.RateType);
      _rentalEquipmentPage.EnterRentalRate(editEstimateLineItemData.RentalRate);
      _rentalEquipmentPage.EnterTax(editEstimateLineItemData.Tax);
      _rentalEquipmentPage.EnterOverhead(editEstimateLineItemData.Overhead);
      _rentalEquipmentPage.EnterMarkup(editEstimateLineItemData.Markup);
    }
  }
}
