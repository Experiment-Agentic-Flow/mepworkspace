using Microsoft.Extensions.Configuration;

namespace MEP.automation.core.SauceLabs
{
  /// <summary>
  /// Helper class to determine execution type (remote vs local) for Sauce Labs integration.
  /// Extracted from ConfigurationHelper to maintain separation of concerns.
  /// </summary>
  public static class SauceLabsExecutionTypeHelper
  {
    /// <summary>
    /// Retrieves the execution type from SauceLabsSettings.json.
    /// </summary>
    /// <returns>"remote" for Sauce Labs execution, "local" for local execution (default)</returns>
    public static string GetExecutionType()
    {
      // NOTE: This assumes SauceLabs/SauceLabsSettings.json is available at the root/output directory
      // and contains a structure like: {"RunSettings": {"ExecutionType": "remote|local"}}
      ConfigurationBuilder executionTypeBuilder = new ConfigurationBuilder();
      IConfigurationRoot configRoot = executionTypeBuilder.AddJsonFile("SauceLabs/SauceLabsSettings.json").Build();

      // Retrieve the execution type from the configuration structure
      return configRoot.GetSection("RunSettings")["ExecutionType"] ?? "local";
    }
  }
}
