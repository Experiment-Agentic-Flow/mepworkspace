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

    public List<string> GetReportsData(string role)
    {
      List<string> result;
      ReportsDataRoot rdata = ReadReportsData();

      switch (role)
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
        default:
          _output.WriteLine("~~~~ Invalid request for Reports data");
          result = new List<string>();
          break;
      }
      return result;
    }

    public string ReadAlertsData(string testName, string settingRequested)
    {

      AlertsDataRoot adata = JsonConvert.DeserializeObject<AlertsDataRoot>(File.ReadAllText(@"TestData/AlertsData.json"));
      string result = adata.ItemSearch[testName].GetType().GetProperty(settingRequested).GetValue(adata.ItemSearch[testName], null).ToString();
      return result;
    }

    public Dictionary<string, string> ReadAlertsData(string testName)
    {
      AlertsDataRoot adata = JsonConvert.DeserializeObject<AlertsDataRoot>(File.ReadAllText(@"TestData/AlertsData.json"));
      Dictionary<string, string> newDict = new Dictionary<string, string>();

      newDict.Add("Monitor", adata.ItemSearch[testName].Monitor);
      newDict.Add("Trigger", adata.ItemSearch[testName].Trigger);
      newDict.Add("FilterStates", adata.ItemSearch[testName].FilterStates);
      newDict.Add("FilterCounties", adata.ItemSearch[testName].FilterCounties);
      newDict.Add("FilterCatalogs", adata.ItemSearch[testName].FilterCatalogs);
      newDict.Add("AlertName", adata.ItemSearch[testName].AlertName);
      newDict.Add("NotifEndDate", adata.ItemSearch[testName].NotifEnddate);
      newDict.Add("NotifEmail", adata.ItemSearch[testName].NotifEmail);

      return newDict;
    }
  }
}
