using TechTalk.SpecFlow;
using hcui_e2e.Helpers.MySuppliersHelper;

namespace hcui_e2e.Steps.MySupplierSteps
{
  [Binding]
  public class MySupplierSteps
  {
    private MySuppliersHelper _mySuppliersHelper;

    public MySupplierSteps(MySuppliersHelper mySuppliersHelper

      )
    {
      _mySuppliersHelper = mySuppliersHelper;
    }

    [Given(@"the approved distributors are listed under MySuppliers")]
    public void GivenTheApprovedDistributorsAreListedInMySuppliers()
    {
      _mySuppliersHelper.CheckTheApprovedDistributorsAreListedInMySuppliers();
    }
  }
}
