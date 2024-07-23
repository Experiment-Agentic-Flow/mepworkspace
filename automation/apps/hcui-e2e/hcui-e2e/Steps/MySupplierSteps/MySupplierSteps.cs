using hcui_e2e.Helpers.MySuppliersHelper;
using hcui_e2e.Model;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.MySupplierSteps
{
  [Binding]
  public class MySupplierSteps
  {
    private MySuppliersHelper _mySuppliersHelper;
    private List<MySuppliersData> mySuppliersData = JsonConvert.DeserializeObject<List<MySuppliersData>>(File.ReadAllText(@"TestData/MySuppliers.json"));

    public MySupplierSteps(MySuppliersHelper mySuppliersHelper)
    {
      _mySuppliersHelper = mySuppliersHelper;
    }

    [Given(@"the approved distributors are listed under MySuppliers")]
    public void GivenTheApprovedDistributorsAreListedInMySuppliers()
    {
      List<string> actualApprovedSuppliers = new List<string> { "ELLIOTT ELECTRIC SUPPLY", "Trimble Dev Testing - Distributor 1", "Trimble Dev Testing - Distributor 2", "Trimble Dev Testing - Distributor 5" };
      _mySuppliersHelper.CheckTheApprovedDistributorsAreListedInMySuppliers(mySuppliersData, actualApprovedSuppliers);
    }
  }
}
