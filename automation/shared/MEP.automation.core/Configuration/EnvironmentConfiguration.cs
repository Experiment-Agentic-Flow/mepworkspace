using System.Collections.Generic;

namespace MEP.automation.core.Configuration
{
  public class Login
  {
    public string RegionIndustryId { get; set; }
    /// <summary>
    /// Optional. The azure app config key used to identify a test account.
    /// </summary>
    public string AzureAppConfigKey { get; set; }
    public string UserName { get; set; }
    public string Password { get; set; }
    public string CompanyName { get; set; }
    public string UserAccountType { get; set; }
    public bool IsDefault { get; set; }
    /// <summary>
    /// Stores additional query parameters used for the application url, which are tied to the user which is logged in
    /// The query parameters should not be duplicated
    /// e.g. the licenseId in the url below
    /// http://localhost:4200?licenseId=123456-1233
    /// </summary>
    public List<UrlQueryParam> AdditionalUrlQueryParams { get; set; } = new List<UrlQueryParam>();
  }

  public class EnvironmentConfiguration
  {
    public string BaseUrl { get; set; }
    public List<Login> Logins { get; set; }
    public string UserAccountType { get; set; }
    public string LCStudioUrl { get; set; }
  }
}
