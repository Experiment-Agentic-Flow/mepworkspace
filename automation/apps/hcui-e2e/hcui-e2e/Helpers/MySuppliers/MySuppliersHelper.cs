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
      Assert.Equal(3, _mySuppliersPage.ApprovedSuppliersCount());
      for (int i = 0; i < expectedApprovedDistributors.Count; i++)
      {
        string expectedName = expectedApprovedDistributors[i].ApprovedSupplierNames.ToString();
        string actualName = _mySuppliersPage.GetApprovedSuppliersName(actualApprovedDistributors[i]);
        Assert.Equal(expectedName, actualName);
      }
    }
  }
}
