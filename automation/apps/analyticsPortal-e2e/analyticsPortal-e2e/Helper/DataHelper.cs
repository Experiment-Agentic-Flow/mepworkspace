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
      result = roledata.Roles[role].GetType().GetProperty(settingRequested).GetValue(roledata.Roles[role], null).ToString();

      return result;
    }

  }
}
