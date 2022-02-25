using System.Collections.Generic;

namespace MEP.automation.core.Configuration
  {
  public class Login
    {
    public string RegionIndustryId { get; set; }

    public string UserName { get; set; }

    public string Password { get; set; }

    public string CompanyName { get; set; }

    public string UserAccountType { get; set; }

    public bool IsDefault { get; set; }
  }

  public class EnvironmentConfiguration
    {
    public string BaseUrl { get; set; }
    public List<Login> Logins { get; set; }
    public string UserAccountType { get; set; }
    }
  }
