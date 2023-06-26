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
    string ads;
    string triggerCount;
    string triggerDates;

    public string Monitor { get => monitor; set => monitor = value; }
    public string Trigger { get => trigger; set => trigger = value; }
    public string FilterStates { get => filterStates; set => filterStates = value; }
    public string FilterCounties { get => filterCounties; set => filterCounties = value; }
    public string FilterCatalogs { get => filterCatalogs; set => filterCatalogs = value; }
    public string AlertName { get => alertName; set => alertName = value; }
    public string NotifEnddate { get => notifEnddate; set => notifEnddate = value; }
    public string NotifEmail { get => notifEmail; set => notifEmail = value; }
    public string Ads { get => ads; set => ads = value; }
    public string TriggerCount { get => triggerCount; set => triggerCount = value; }
    public string TriggerDates { get => triggerDates; set => triggerDates = value; }

    public AlertsData(string monitorType, string frequency, string states = "All", string counties = "All", string catalogItems = "All",
              string name = "" , string enddate = "", string email = "", string filterAds = "", string count = "", string dateRange= "")
    {
      monitor = monitorType;
      trigger = frequency;
      filterStates = states;
      filterCounties = counties;
      filterCatalogs = catalogItems;
      alertName = name;
      notifEnddate = enddate;
      notifEmail = email;
      ads = filterAds;
      triggerCount = count;
      triggerDates = dateRange;
    }
  }

  partial class AlertsDataRoot
  {
    public Dictionary<string, AlertsData> ItemSearchCount { set; get; }
    public Dictionary<string, AlertsData> AdClick { set; get; }
    public Dictionary<string, AlertsData> AdImpression { set; get; }
  }
}
