using analyticsPortal_e2e.Pages;
using System.Collections.Generic;
using System.Data.Common;

namespace analyticsPortal_e2e.TestData
{
  partial class AlertsData
  {
    string monitor;
    string trigger;
    string filterStates;
    string filterCounties;
    string filterCatalogs;
    string alertName;
    string notifEnddate;
    string notifEmail;

    public string Monitor { get => monitor; set => monitor = value; }
    public string Trigger { get => trigger; set => trigger = value; }
    public string FilterStates { get => filterStates; set => filterStates = value; }
    public string FilterCounties { get => filterCounties; set => filterCounties = value; }
    public string FilterCatalogs { get => filterCatalogs; set => filterCatalogs = value; }
    public string AlertName { get => alertName; set => alertName = value; }
    public string NotifEnddate { get => notifEnddate; set => notifEnddate = value; }
    public string NotifEmail { get => notifEmail; set => notifEmail = value; }

    public AlertsData(string monitorType, string frequency, string states = "All", string counties = "All", string catalogItems = "All",
              string name = "" , string enddate = "", string email = "")
    {
      monitor = monitorType;
      trigger = frequency;
      filterStates = states;
      filterCounties = counties;
      filterCatalogs = catalogItems;
      alertName = name;
      notifEnddate = enddate;
      notifEmail = email;
    }
  }

  partial class AlertsDataRoot
  {
    public Dictionary<string, AlertsData> ItemSearch { set; get; }
  }
}
