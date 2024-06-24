using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.MySuppliers;
using hcui_e2e.Pages.NavigationMenu;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.project.Helper;
using Xunit;

namespace hcui_e2e.Helpers.MySuppliersHelper
{
  public class MySuppliersHelper
  {
    private MySuppliersPage _mySuppliersPage;
    private NavigationMenuPage _navigationMenuPage;
    private Spinners _spinners;
    private WaitHelper _waitHelper;
    private AuditTrailHelper _auditTrailHelper;
    private AuditTrailPage _auditTrailPage;
    private ContentSearchPage _contentSearchPage;
    private Spinners _spinner;
    private AssertHelper.AssertHelper _assertHelper;
    private ProjectHelper _projectHelper;
    private int ExpectedApprovedSuppliersCount = 3;

    public MySuppliersHelper(MySuppliersPage mySuppliersPage, NavigationMenuPage navigationMenuPage, Spinners spinners, WaitHelper waitHelper, AuditTrailPage auditTrailPage, AuditTrailHelper auditTrailHelper, ContentSearchPage contentSearchPage, Spinners spinner, AssertHelper.AssertHelper assertHelper, ProjectHelper projectHelper)
    {
      _mySuppliersPage = mySuppliersPage;
      _navigationMenuPage = navigationMenuPage;
      _spinners = spinners;
      _waitHelper = waitHelper;
      _auditTrailHelper = auditTrailHelper;
      _auditTrailPage = auditTrailPage;
      _contentSearchPage = contentSearchPage;
      _spinner = spinner;
      _assertHelper = assertHelper;
      _projectHelper = projectHelper;
    }

    public void CheckTheApprovedDistributorsAreListedInMySuppliers()
    {
      _navigationMenuPage.ClickMySuppliersMenu();
      _spinners.WaitForBigBlueSpinnerToBeInvisible();
      _mySuppliersPage.IsAddSupplierButtonDisplayed();
      _mySuppliersPage.IsDeleteButtonEnabled();
      //check there are 3 approved status

      Assert.Equal(ExpectedApprovedSuppliersCount, _mySuppliersPage.ApprovedSuppliersCount());

      //check the supplier names are correct??

      Assert.Equal("Trimble Dev Testing - Distributor 1", _mySuppliersPage.GetApprovedStatusText(0));
      Assert.Equal("Trimble Dev Testing - Distributor 1", _mySuppliersPage.GetApprovedStatusText(1));
      Assert.Equal("Trimble Dev Testing - Distributor 1", _mySuppliersPage.GetApprovedStatusText(2));
    }
  }
}
