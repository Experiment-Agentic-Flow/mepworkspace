using analyticsPortal_e2e.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using Xunit.Abstractions;

namespace analyticsPortal_e2e.Helper
{
  class DataHelper
  {
    private readonly ITestOutputHelper _output;

    public DataHelper(ITestOutputHelper output)
    {
      _output = output;
    }

    public RoleDataRoot ReadRoleData()
    {
      RoleDataRoot result = JsonConvert.DeserializeObject<RoleDataRoot>(File.ReadAllText(@"TestData/RoleData.json"));
      return result;
    }

    public string GetDataSetting(string role, string settingRequested)
    {
      RoleDataRoot roledata = ReadRoleData();
      string result = roledata.Roles[role].GetType().GetProperty(settingRequested).GetValue(roledata.Roles[role], null).ToString();
      return result;
    }

    public HelpDataRoot ReadHelpData()
    {
      var jsondata = File.ReadAllText(@"TestData/HelpPageData.json");
      HelpDataRoot helpdata = JsonConvert.DeserializeObject<HelpDataRoot>(jsondata);
      return helpdata;
    }

    public ReportsDataRoot ReadReportsData()
    {
      var jsondata = File.ReadAllText(@"TestData/ReportsPageData.json");
      ReportsDataRoot reportsdata = JsonConvert.DeserializeObject<ReportsDataRoot>(jsondata);
      return reportsdata;
    }

    public List<string> GetHelpData(string role)
    {
      List<string> result;
      HelpDataRoot hdata = ReadHelpData();

      switch (role)
      {
        case "Manufacturer":
        case "ManufacturerBasic":
          result = hdata.HelpPageTitles.Manufacturer;
          break;
        case "Contractor":
          result = hdata.HelpPageTitles.Contractor;
          break;
        case "InternalUser":
          result = hdata.HelpPageTitles.Internaluser;
          break;
        default:
          _output.WriteLine("~~~~ Invalid");
          result = new List<string>();
          break;
      }
      return result;
    }

    public List<string> GetHelpDataText(string role)
    {
      List<string> result2;
      HelpDataRoot hdata2 = ReadHelpData();

      switch (role)
      {
        case "Manufacturer":
        case "ManufacturerBasic":
          result2 = hdata2.HelpPageText.Manufacturer;
          break;
        case "Contractor":
          result2 = hdata2.HelpPageText.Contractor;
          break;
        case "InternalUser":
         result2 = hdata2.HelpPageText.Internaluser;
          break;
        default:
          _output.WriteLine("~~~~ Invalid");
          result2 = new List<string>();
          break;
      }
      return result2;
    }

    public List<string> GetModalText(string role)
    {
      List<string> result3;
      HelpDataRoot hdata3 = ReadHelpData();

      switch (role)
      {
        case "ContactInformation":
          result3 = hdata3.HelpPageModals.ContactInformation;
          break;
        default:
          _output.WriteLine("~~~~ Invalid");
          result3 = new List<string>();
          break;
      }
      return result3;
    }

    public List<string> GetHelpPDFdata(string pdfTitle)
    {
      List<string> result;
      HelpDataRoot pdfData = ReadHelpData();

      switch (pdfTitle)
      {
        case "ManufacturerUserGuidePDF":
          result = pdfData.HelpPagePDFs.ManufacturerUserGuidePDF;
          break;
        case "ContractorOverviewPDF":
          result = pdfData.HelpPagePDFs.ContractorOverviewPDF;
          break;
        case "AnalyticsScoreOverviewPDF":
          result = pdfData.HelpPagePDFs.AnalyticsScoreOverviewPDF;
          break;
        default:
          _output.WriteLine("~~~~ Invalid");
          result = new List<string>();
          break;
      }
      return result;
    }

    public List<string> GetReportsData(string reportPage)
    {
      List<string> result;
      ReportsDataRoot rdata = ReadReportsData();

      switch (reportPage)
      {
        case "Manufacturer":
        case "ManufacturerBasic":
          result = rdata.ReportsPageTabs.Manufacturer;
          break;
        case "Contractor":
          result = rdata.ReportsPageTabs.Contractor;
          break;
        case "InternalUser":
          result = rdata.ReportsPageTabs.Internaluser;
          break;
        case "ManufacturerUrls":
        case "ManufacturerBasicUrls":
          result = rdata.ReportsPageUrls.Manufacturer;
          break;
        case "ContractorUrls":
          result = rdata.ReportsPageUrls.Contractor;
          break;
        case "InternalUserUrls":
          result = rdata.ReportsPageUrls.Internaluser;
          break;
        default:
          _output.WriteLine("~~~~ Invalid request for Reports data");
          result = new List<string>();
          break;
      }
      return result;
    }

    public List<string> GetManufacturerReportsData(string reportName)
    {
      List<string> result;
      var jsondata = File.ReadAllText(@"TestData/ManufacturerReportsData.json");
      ReportsDataRoot reportsdata = JsonConvert.DeserializeObject<ReportsDataRoot>(jsondata);

      switch (reportName)
      {
        case "ItemSearchSummary":
          result = reportsdata.ItemSearch.SummaryStatistics;
          break;
        case "ItemSearchFilters":
          result = reportsdata.ItemSearch.Filters;
          break;
        case "ContentHealthSummary":
          result = reportsdata.ContentHealth.SummaryStatistics;
          break;
        case "ContentHealthFilters":
          result = reportsdata.ContentHealth.Filters;
          break;
        default:
          _output.WriteLine("~~~~ Invalid request for Reports data");
          result = new List<string>();
          break;
      }
      return result;
    }

    public List<string> GetInternalUserReportsData(string reportName)
    {
      List<string> result;
      var jsondata = File.ReadAllText(@"TestData/InternalUserReportsData.json");
      ReportsDataRoot reportsdata = JsonConvert.DeserializeObject<ReportsDataRoot>(jsondata);

      switch (reportName)
      {
        case "TCCSummary":
          result = reportsdata.TrimbleConstructionContent.SummaryStatistics;
          break;
        case "TCCFilters":
          result = reportsdata.TrimbleConstructionContent.Filters;
          break;
        default:
          _output.WriteLine("~~~~ Invalid request for Reports data");
          result = new List<string>();
          break;
      }
      return result;
    }

    public List<string> GetProfileData(string profile)
    {
      List<string> result;
      var jsondata = File.ReadAllText(@"TestData/MyProfileData.json");
      MyProfileDataRoot profiledata = JsonConvert.DeserializeObject<MyProfileDataRoot>(jsondata);
      var test = profile;
      switch (profile)
      {
        case "ChooseCustomerMFG":
          result = profiledata.ChooseCustomer.Manufacturer;
          break;
        case "ChooseCustomerMFGbasic":
          result = profiledata.ChooseCustomer.ManufacturerBasic;
          break;
        case "ChooseCustomerInternalUser":
          result = profiledata.ChooseCustomer.Internaluser;
          break;
        case "ChooseCustomerContractor":
          result = profiledata.ChooseCustomer.Contractor;
          break;
        case "MyProfileMFG":
          result = profiledata.MyProfile.Manufacturer;
          break;
        case "MyProfileMFGbasic":
          result = profiledata.MyProfile.ManufacturerBasic;
          break;
        case "MyProfileInternalUser":
          result = profiledata.MyProfile.Internaluser;
          break;
        case "MyProfileContractor":
          result = profiledata.MyProfile.Contractor;
          break;
        default:
          _output.WriteLine("~~~~ Invalid request for MyProfile data");
          result = new List<string>();
          break;
      }
      return result;
    }

    public string ReadAlertsDataByKey(string testName, string settingRequested)
    {
      AlertsDataRoot adata = JsonConvert.DeserializeObject<AlertsDataRoot>(File.ReadAllText(@"TestData/AlertsData.json"));
      string result = adata.ItemSearchCount[testName].GetType().GetProperty(settingRequested).GetValue(adata.ItemSearchCount[testName], null).ToString();
      return result;
    }

    public Dictionary<string, string> ReadAlertsData(string alertType, string testName)
    {
      AlertsDataRoot adata = JsonConvert.DeserializeObject<AlertsDataRoot>(File.ReadAllText(@"TestData/AlertsData.json"));
      Dictionary<string, string> newDict = new Dictionary<string, string>();

      if(alertType.Contains("ItemSearch"))
      {
        newDict.Add("Monitor", adata.ItemSearchCount[testName].Monitor);
        newDict.Add("Trigger", adata.ItemSearchCount[testName].Trigger);
        newDict.Add("FilterStates", adata.ItemSearchCount[testName].FilterStates);
        newDict.Add("FilterCounties", adata.ItemSearchCount[testName].FilterCounties);
        newDict.Add("FilterCatalogs", adata.ItemSearchCount[testName].FilterCatalogs);
        newDict.Add("AlertName", adata.ItemSearchCount[testName].AlertName);
        newDict.Add("NotifEndDate", adata.ItemSearchCount[testName].NotifEnddate);
        newDict.Add("NotifEmail", adata.ItemSearchCount[testName].NotifEmail);
      }
      else if (alertType.Contains("AdClick"))
      {
        newDict.Add("Monitor", adata.AdClick[testName].Monitor);
        newDict.Add("Trigger", adata.AdClick[testName].Trigger);
        newDict.Add("Ads", adata.AdClick[testName].Ads);
        newDict.Add("AlertName", adata.AdClick[testName].AlertName);
        newDict.Add("NotifEndDate", adata.AdClick[testName].NotifEnddate);
        newDict.Add("NotifEmail", adata.AdClick[testName].NotifEmail);
      }
      else
      {
        newDict.Add("Monitor", adata.AdImpression[testName].Monitor);
        newDict.Add("Trigger", adata.AdImpression[testName].Trigger);
        newDict.Add("Ads", adata.AdImpression[testName].Ads);
        newDict.Add("AlertName", adata.AdImpression[testName].AlertName);
        newDict.Add("NotifEndDate", adata.AdImpression[testName].NotifEnddate);
        newDict.Add("NotifEmail", adata.AdImpression[testName].NotifEmail);
      }

      return newDict;
    }
  }
}
