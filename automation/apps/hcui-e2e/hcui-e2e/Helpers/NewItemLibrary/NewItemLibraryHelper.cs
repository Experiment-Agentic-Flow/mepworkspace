using hcui_e2e.Pages.NewItemLibrary;
using hcui_e2e.TestData;
using MEP.automation.core.Pages;
using MEP.automation.quantityTakeoff.Configs;

namespace hcui_e2e.Helpers.NewItemLibrary
{
  public class NewItemLibraryHelper
  {
    private NewItemsPage _newItemsPage;
    private Spinners _spinner;

    public NewItemLibraryHelper(
      NewItemsPage newItemsPage,
      Spinners Spinner
      )

    {
      _newItemsPage = newItemsPage;
      _spinner = Spinner;
    }

    public void CreateAnItem(EstimateLineItemData item, int rowIndex, Common.ToastMessage toastMessage, bool quantityIs = false)
    {
      _newItemsPage.ClickItemDisplayed(rowIndex);

      _newItemsPage.IsCreateItemButtonEnabled();

      _newItemsPage.ClickCreateItemButton();

      _newItemsPage.EnterCatalogNumber(item.CatalogNumber);

      _newItemsPage.EnterItemDescription(item.ItemDescription);

      _newItemsPage.EnterSize(item.Size);

      _newItemsPage.EnterMaterial(item.Material);

      _newItemsPage.EnterItemType(item.ItemType);

      _newItemsPage.EnterManufacturer(item.Manufacturer);

      _newItemsPage.EnterPrice(item.Price);

      _newItemsPage.EnterPriceUnit(item.PriceUnit);

      _newItemsPage.EnterLabor(item.Labor);

      _newItemsPage.EnterLaborUnit(item.LaborUnit);

      if (quantityIs == false)
      {
        _newItemsPage.SelectCountQuantityIs(item.MeasureType);
      }
      else
      {
        _newItemsPage.SelectLengthQuantityIs(item.MeasureType);
      }

      _newItemsPage.HitTabKey();

      _spinner.WaitForTinyBlueSpinnerToBeInvisible();

      _newItemsPage.WaitForGreenToastMessageToBeVisible();

      _newItemsPage.VerifyGreenToastMessage(toastMessage.Message);
    }

    public void DeleteAnItem(string rowIndexOfItem, Common.ToastMessage toastMessage)
    {
      _newItemsPage.IsCreateItemButtonEnabled();
      _newItemsPage.IsDeleteButtonEnabled();
      _newItemsPage.ClickRowSelector(rowIndexOfItem);
      _newItemsPage.ClickDeleteButton();
      _newItemsPage.ClickYesRemoveButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _newItemsPage.WaitForGreenToastMessageToBeVisible();
      _newItemsPage.VerifyGreenToastMessage(toastMessage.Message);
    }

    public void EditAnItemAfterCreating(EstimateLineItemData item, Common.ToastMessage toastMessage, bool quantityIs = false)
    {
      _newItemsPage.IsCreateItemButtonEnabled();

      _newItemsPage.IsDeleteButtonEnabled();

      _newItemsPage.UpdateItemDescription();

      _newItemsPage.IsUniqueWarningMessageDisplayed();

      _newItemsPage.VerifyValidationErrorMessage(item.ValidationMessage);

      _newItemsPage.EnterItemDescription(item.ItemDescription);

      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();

      _newItemsPage.EnterSize(item.Size);

      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();

      _newItemsPage.EnterMaterial(item.Material);

      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();

      _newItemsPage.EnterItemType(item.ItemType);

      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();

      _newItemsPage.EnterManufacturer(item.Manufacturer);

      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();

      _newItemsPage.EnterPrice(item.Price);

      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();

      _newItemsPage.EnterPriceUnit(item.PriceUnit);

      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();

      _newItemsPage.EnterLabor(item.Labor);

      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();

      _newItemsPage.EnterLaborUnit(item.LaborUnit);

      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();

      if (quantityIs == false)
      {
        _newItemsPage.SelectCountQuantityIs(item.MeasureType);
      }
      else
      {
        _newItemsPage.SelectLengthQuantityIs(item.MeasureType);
      }

      _spinner.WaitForTinyBlueSpinnerToBeInvisible();

      _newItemsPage.WaitForGreenToastMessageToBeVisible();

      _newItemsPage.VerifyGreenToastMessage(toastMessage.Message);
    }
  }
}
