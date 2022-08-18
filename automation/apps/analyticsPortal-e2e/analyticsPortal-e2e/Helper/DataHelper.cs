using analyticsPortal_e2e.TestData;
using Newtonsoft.Json;
using System.IO;
using TechTalk.SpecFlow;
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
      string result = "";

      switch (settingRequested)
      {
        case "DefaultPage":
          result = roledata.Roles[role].DefaultPage;
          break;
        case "SecondPage":
          result = roledata.Roles[role].SecondPage;
          break;
        case "ThirdPage":
          result = roledata.Roles[role].ThirdPage;
          break;
        case "FourthPage":
          result = roledata.Roles[role].FourthPage;
          break;
        case "HelpPage":
          result = roledata.Roles[role].HelpPage;
          break;
        default:
          _output.WriteLine("~~~~ Invalid page");
          break;
      }
      return result;
    }

  }
}
