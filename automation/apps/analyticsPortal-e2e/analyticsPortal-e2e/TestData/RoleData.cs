using System.Collections.Generic;

namespace analyticsPortal_e2e.TestData
{
  partial class RoleData
  {
    string defaultpage;
    string secondpage;
    string thirdpage;
    string fourthpage;
    string helppage;

    public string DefaultPage { get => defaultpage; set => defaultpage = value; }
    public string SecondPage { get => secondpage; set => secondpage = value; }
    public string ThirdPage { get => thirdpage; set => thirdpage = value; }
    public string FourthPage { get => fourthpage; set => fourthpage = value; }
    public string HelpPage { get => helppage; set => helppage = value; }

    public RoleData(string d, string s, string h, string a = "default", string f = "default")
    {
      defaultpage = d;
      secondpage = s;
      thirdpage = a;
      fourthpage = f;
      helppage = h;
    }
  }

  partial class RoleDataRoot
  {
    public Dictionary<string, RoleData> Roles { set; get; }
  }
}
