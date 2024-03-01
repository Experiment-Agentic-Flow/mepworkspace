using hcui_e2e.Pages.Closeout;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;

namespace hcui_e2e.Helpers.AuditTrail
{
  public class RentalEquipmentHelper
  {
    private RentalEquipmentPage _rentalEquipmentPage;

    public RentalEquipmentHelper(RentalEquipmentPage rentalEquipmentPage)
    {
      _rentalEquipmentPage = rentalEquipmentPage;
    }

    public void StepsToSelectRateTypeFromDropdown(string ratetype)
    {
      _rentalEquipmentPage.ClickRateType();
      _rentalEquipmentPage.ClickRateDropdownByIndex();
      _rentalEquipmentPage.SelectOptionFromDropdown(ratetype);
    }

    public void AddANewRentalEquipment(EstimateLineItemData addEstimateLineItemData)
    {
      _rentalEquipmentPage.EnterDescription(addEstimateLineItemData.Equipment);
      _rentalEquipmentPage.EnterQuantity(addEstimateLineItemData.Quantity);
      _rentalEquipmentPage.EnterDuration(addEstimateLineItemData.RentalLength);
      _rentalEquipmentPage.EnterRate(addEstimateLineItemData.RentalRate);
      _rentalEquipmentPage.EnterTax(addEstimateLineItemData.Tax);
      _rentalEquipmentPage.EnterOverhead(addEstimateLineItemData.Overhead);
      _rentalEquipmentPage.EnterMarkup(addEstimateLineItemData.Markup);
    }

    public void EditARentalEquipment(EstimateLineItemData editEstimateLineItemData)
    {
      _rentalEquipmentPage.EditDescription(editEstimateLineItemData.Equipment);
      _rentalEquipmentPage.EnterQuantity(editEstimateLineItemData.Quantity);
      _rentalEquipmentPage.EnterDuration(editEstimateLineItemData.RentalLength);
      StepsToSelectRateTypeFromDropdown(editEstimateLineItemData.RateType);
      _rentalEquipmentPage.EnterRate(editEstimateLineItemData.RentalRate);
      _rentalEquipmentPage.EnterTax(editEstimateLineItemData.Tax);
      _rentalEquipmentPage.EnterOverhead(editEstimateLineItemData.Overhead);
      _rentalEquipmentPage.EnterMarkup(editEstimateLineItemData.Markup);
    }
  }
}
