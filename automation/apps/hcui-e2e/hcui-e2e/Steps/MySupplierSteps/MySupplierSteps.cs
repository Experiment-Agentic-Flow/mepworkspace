using hcui_e2e.Helpers.MySuppliersHelper;
using hcui_e2e.Model;
using Newtonsoft.Json;
using System;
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

    [Given(@"the approved distributors for (.*) are listed under MySuppliers")]
    public void GivenTheApprovedDistributorsForSXUSElecAreListedUnderMySuppliers(string region)
    {
      SelectMenuFromMyContent(region);
    }

    public void SelectMenuFromMyContent(string region)
    {
      try
      {
        Dictionary<string, Action> menuActions = new Dictionary<string, Action>
        {
            { "SXUSElec", () =>
                {
                    List<string> actualApprovedSuppliers = new List<string>
                    {
                        "ELLIOTT ELECTRIC SUPPLY",
                        "Trimble Dev Testing - Distributor 1",
                        "Trimble Dev Testing - Distributor 2",
                        "Trimble Dev Testing - Distributor 5"
                    };
                    _mySuppliersHelper.CheckTheApprovedDistributorsAreListedInMySuppliers(mySuppliersData[0].ApprovedSupplierNames, actualApprovedSuppliers);
                }
            },
            { "SXUKElec", () =>
                {
                    List<string> actualApprovedSuppliers = new List<string>
                    {
                        "BEW Electrical Distributors Ltd",
                        "BSS Group Ltd",
                        "UK Test Distributor 1",
                        "UK Test Distributor 2",
                        "UK Test Distributor 3"
                    };
                    _mySuppliersHelper.CheckTheApprovedDistributorsAreListedInMySuppliers(mySuppliersData[1].ApprovedSupplierNames, actualApprovedSuppliers);
                }
            }
        };

        if (menuActions.ContainsKey(region))
        {
          menuActions[region]();
        }
        else
        {
          throw new ArgumentException("Invalid menu option");
        }
      }
      catch (Exception ex)
      {
        // Catch all other exceptions
        Console.WriteLine($"An error occurred while selecting the menu: {ex.Message}");
        throw;
      }
    }
  }
}
