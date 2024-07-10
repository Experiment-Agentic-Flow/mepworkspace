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

      int expectedSuppliersCount = expectedApprovedDistributors[0].ApprovedSupplierNames.Count;
      int actualSuppliersCount = _mySuppliersPage.ApprovedSuppliersCount();

      Assert.Equal(expectedSuppliersCount, actualSuppliersCount);

      for (int i = 0; i < actualSuppliersCount; i++)
      {
        string expectedName = expectedApprovedDistributors[0].ApprovedSupplierNames[i];
        string actualName = _mySuppliersPage.GetApprovedSuppliersName(actualApprovedDistributors[i]);
        Assert.Equal(expectedName, actualName);
      }
    }
  }
}
