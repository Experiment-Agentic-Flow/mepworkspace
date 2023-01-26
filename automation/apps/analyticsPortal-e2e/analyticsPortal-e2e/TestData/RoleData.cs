using System.Collections.Generic;

namespace analyticsPortal_e2e.TestData
{
  partial class RoleData
  {
    string defaultPage;
    string secondPage;
    string thirdPage;
    string fourthPage;
    string helpPage;

    public string DefaultPage { get => defaultPage; set => defaultPage = value; }
    public string SecondPage { get => secondPage; set => secondPage = value; }
    public string ThirdPage { get => thirdPage; set => thirdPage = value; }
    public string FourthPage { get => fourthPage; set => fourthPage = value; }
    public string HelpPage { get => helpPage; set => helpPage = value; }

    public RoleData(string first, string second, string help, string third = "default", string fourth = "default")
    {
      defaultPage = first;
      secondPage = second;
      thirdPage = third;
      fourthPage = fourth;
      helpPage = help;
    }
  }

  partial class RoleDataRoot
  {
    public Dictionary<string, RoleData> Roles { set; get; }
  }
}
