using hcui_e2e.Model;
using hcui_e2e.Pages.Closeout;
using MEP.automation.core.Helpers;
using Xunit;

namespace hcui_e2e.Helpers.AuditTrail
{
  public class RentalEquipmentHelper
  {
    private RentalEquipmentPage _rentalEquipmentPage;
    private WaitHelper _waitHelper;
    private int addIndexRow;
    private int editIndexRow = 2;

    public RentalEquipmentHelper(RentalEquipmentPage rentalEquipmentPage, WaitHelper waitHelper)
    {
      _rentalEquipmentPage = rentalEquipmentPage;
      _waitHelper = waitHelper;
    }

    public void StepsToSelectRateTypeFromDropdown(string ratetype, int index)
    {
      _rentalEquipmentPage.ClickRateDropdownByIndex(index);
      _rentalEquipmentPage.SelectOptionFromDropdown(ratetype);
    }

    public void AddANewRentalEquipment(CloseoutLineItemData addEstimateLineItemData)
    {
      _waitHelper.PowerNap("large");
      _rentalEquipmentPage.EnterDescription(addEstimateLineItemData.Equipment);
      _rentalEquipmentPage.EnterQuantity(addEstimateLineItemData.Quantity, addIndexRow);
      _rentalEquipmentPage.EnterDuration(addEstimateLineItemData.RentalLength, addIndexRow);
      StepsToSelectRateTypeFromDropdown(addEstimateLineItemData.RateType, addIndexRow);
      _rentalEquipmentPage.EnterRate(addEstimateLineItemData.RentalRate, addIndexRow);
      _rentalEquipmentPage.EnterTax(addEstimateLineItemData.Tax, addIndexRow);
      _rentalEquipmentPage.EnterOverhead(addEstimateLineItemData.Overhead, addIndexRow);
      _rentalEquipmentPage.EnterMarkup(addEstimateLineItemData.Markup, addIndexRow);
      _waitHelper.PowerNap("xlarge");
    }

    public void EditARentalEquipment(CloseoutLineItemData editEstimateLineItemData)
    {
      _waitHelper.PowerNap("large");
      _rentalEquipmentPage.EditDescription(editEstimateLineItemData.Equipment, editIndexRow);
      _rentalEquipmentPage.EnterQuantity(editEstimateLineItemData.Quantity, editIndexRow);
      _rentalEquipmentPage.EnterDuration(editEstimateLineItemData.RentalLength, editIndexRow);
      StepsToSelectRateTypeFromDropdown(editEstimateLineItemData.RateType, editIndexRow);
      _rentalEquipmentPage.EnterRate(editEstimateLineItemData.RentalRate, editIndexRow);
      _rentalEquipmentPage.EnterTax(editEstimateLineItemData.Tax, editIndexRow);
      _rentalEquipmentPage.EnterOverhead(editEstimateLineItemData.Overhead, editIndexRow);
      _rentalEquipmentPage.EnterMarkup(editEstimateLineItemData.Markup, editIndexRow);
    }
    public void VerifyRentalEquipmentsValues(CloseoutLineItemData calculatedTotalValues)
    {
      _waitHelper.PowerNap("large");
      Assert.Equal(calculatedTotalValues.Equipment, _rentalEquipmentPage.ReturnDescription(2));
      Assert.Equal(calculatedTotalValues.Quantity, _rentalEquipmentPage.ReturnQuantity(2));
      Assert.Equal(calculatedTotalValues.RentalLength, _rentalEquipmentPage.ReturnRentallength(2));
      Assert.Equal(calculatedTotalValues.RateType, _rentalEquipmentPage.ReturnRatetype(2));
      Assert.Equal(calculatedTotalValues.RentalRate, _rentalEquipmentPage.ReturnRentalRate(2));
      Assert.Equal(calculatedTotalValues.Tax, _rentalEquipmentPage.ReturnTax(2));
      Assert.Equal(calculatedTotalValues.Overhead, _rentalEquipmentPage.ReturnOverhead(2));
      Assert.Equal(calculatedTotalValues.Markup, _rentalEquipmentPage.ReturnMarkup(2));
      Assert.Equal(calculatedTotalValues.EquipCostInFooter, _rentalEquipmentPage.ReturnInitialCostInFooter());
      Assert.Equal(calculatedTotalValues.TotalCostInFooter, _rentalEquipmentPage.ReturnTotalCostInFooter());
    }
  }
}
