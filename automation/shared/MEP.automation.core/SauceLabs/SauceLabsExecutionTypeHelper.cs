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
    /// Retrieves the execution type from AppExecutionEnv.json.
    /// </summary>
    /// <returns>"remote" for Sauce Labs execution, "local" for local execution (default)</returns>
    public static string GetExecutionType()
    {
      // NOTE: This assumes AppExecutionEnv.json is available at the root/output directory
      // and contains ExecutionType at the root level: {"ExecutionType": "remote|local"}
      ConfigurationBuilder executionTypeBuilder = new ConfigurationBuilder();
      IConfigurationRoot configRoot = executionTypeBuilder.AddJsonFile("AppExecutionEnv.json").Build();

      // Retrieve the execution type from the root level of the configuration
      return configRoot["ExecutionType"] ?? "local";
    }
  }
}
