using hcui_e2e.Model;
using hcui_e2e.Pages.MySuppliers;
using hcui_e2e.Pages.NavigationMenu;
using MEP.automation.core.Pages;
using System.Collections.Generic;
using Xunit;

namespace hcui_e2e.Helpers.MySuppliersHelper
{
  public class MySuppliersHelper
  {
    private MySuppliersPage _mySuppliersPage;
    private NavigationMenuPage _navigationMenuPage;
    private Spinners _spinners;

    public MySuppliersHelper(MySuppliersPage mySuppliersPage, NavigationMenuPage navigationMenuPage, Spinners spinners)
    {
      _mySuppliersPage = mySuppliersPage;
      _navigationMenuPage = navigationMenuPage;
      _spinners = spinners;
    }

    public void CheckTheApprovedDistributorsAreListedInMySuppliers(List<MySuppliersData> expectedApprovedDistributors, List<string> actualApprovedDistributors)
    {
      _navigationMenuPage.ClickMySuppliersMenu();
      _spinners.WaitForBigBlueSpinnerToBeInvisible();
      _mySuppliersPage.IsAddSupplierButtonDisplayed();
      _mySuppliersPage.IsDeleteButtonEnabled();

      for (int i = 0; i < 4; i++)
      {
        string expectedName = expectedApprovedDistributors[0].ApprovedSupplierNames[i];

        string actualName = GetApprovedSuppliersName(actualApprovedDistributors[i]);

        Assert.Equal(expectedName, actualName);
      }
    }

    public string GetApprovedSuppliersName(string supplierName)
    {
      for (int i = 0; i < _mySuppliersPage.ReturnChipTextCount(); i++)
      {
        var chipText = _mySuppliersPage.ReturnChipText(i);

        if (chipText == "Approved")
        {
          var supplierNames = _mySuppliersPage.GetApprovedSuppliersName(supplierName, i);
          return supplierNames;
        }
      }
      return null;
    }
  }
}
