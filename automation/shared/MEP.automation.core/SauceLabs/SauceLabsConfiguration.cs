using Mep.Platform.Extensions.Azure.AppConfiguration;
using Microsoft.Extensions.Configuration;
using System;
using System.Linq;

namespace MEP.automation.core.SauceLabs
{
  public class SauceLabsConfiguration
  {
    private static readonly Lazy<SauceLabsConfiguration> _lazyInstance =
        new Lazy<SauceLabsConfiguration>(() => LoadConfiguration());

    public string ExecutionType { get; set; }
    public string Browser { get; set; }
    public string BrowserVersion { get; set; }
    public string PlatformName { get; set; }
    public string BuildTag { get; set; }
    public SauceLabsCredentials SauceLabs { get; set; }

    private SauceLabsConfiguration()
    {
      SauceLabs = new SauceLabsCredentials();
    }

    public static SauceLabsConfiguration Instance => _lazyInstance.Value;

    private static SauceLabsConfiguration LoadConfiguration()
    {
      // 1. Load execution environment settings
      var appExecConfig = new ConfigurationBuilder()
          .AddJsonFile("AppExecutionEnv.json", optional: false)
          .Build();

      string executionType = appExecConfig["ExecutionType"] ?? "local";
      string buildTag = appExecConfig["SauceLabsBuildTag"] ?? "E2E";
      bool isAzureAppConfigEnabled = appExecConfig.GetValue<bool>("UseAzureAppConfig", false);

      // Get Azure configuration options
      string executionEnvironmentFileName = appExecConfig["ExecutionEnvironment"];
      string[] domains = appExecConfig.GetSection("AzureAppConfigDomains").Get<string[]>();
      string[] namespaces = appExecConfig.GetSection("AzureAppConfigNamespaces").Get<string[]>();
      string azureEnvironment = appExecConfig.GetSection("AzureAppConfigEnvironment").Get<string>();
      string azureRegion = appExecConfig.GetSection("AzureAppConfigRegion").Get<string>();

      if (azureRegion?.ToUpper() == "US-OR" || azureRegion?.ToLower() == "not-specified")
      {
        azureRegion = "";
      }

      // 2. Build JSON settings + Azure App Config
      var configBuilder = new ConfigurationBuilder()
          .AddJsonFile("SauceLabs/SauceLabsSettings.json", optional: false, reloadOnChange: false);

      if (isAzureAppConfigEnabled)
      {
        configBuilder.UsePlatformAzureAppConfiguration(options =>
        {
          options.LocalSettingsFiles = new[] { executionEnvironmentFileName };
          options.AddDomains(domains);
          options.AddNamespaces(namespaces);
          options.Environment = azureEnvironment;
          options.Region = azureRegion;
        });
      }

      IConfigurationRoot configRoot = configBuilder.Build();

      // 3. Bind configuration
      var config = new SauceLabsConfiguration();
      configRoot.GetSection("RunSettings").Bind(config);
      config.ExecutionType = executionType;
      config.BuildTag = buildTag;

      if (config.ExecutionType?.ToLower() == "remote")
      {
        ApplyCredentials(config, configRoot);
      }

      ValidateConfiguration(config);
      return config;
    }

    private static void ApplyCredentials(SauceLabsConfiguration config, IConfigurationRoot configRoot)
    {
      string envUsername = Environment.GetEnvironmentVariable("SAUCELABS_USERNAME");
      string envAccessKey = Environment.GetEnvironmentVariable("SAUCELABS_ACCESSKEY");

      if (!string.IsNullOrWhiteSpace(envUsername) && !string.IsNullOrWhiteSpace(envAccessKey))
      {
        config.SauceLabs.Username = envUsername;
        config.SauceLabs.AccessKey = envAccessKey;
        return;
      }

      string azureUsername = configRoot["SauceLabs:Username"];
      string azureAccessKey = configRoot["SauceLabs:AccessKey"];

      if (!string.IsNullOrWhiteSpace(azureUsername) && !string.IsNullOrWhiteSpace(azureAccessKey))
      {
        config.SauceLabs.Username = azureUsername;
        config.SauceLabs.AccessKey = azureAccessKey;
        return;
      }
    }

    private static void ValidateConfiguration(SauceLabsConfiguration config)
    {
      if (string.IsNullOrWhiteSpace(config.ExecutionType))
      {
        throw new Exception("ExecutionType is not configured in AppExecutionEnv.json");
      }

      if (config.ExecutionType.ToLower() == "remote")
      {
        if (string.IsNullOrWhiteSpace(config.SauceLabs?.Username) ||
            string.IsNullOrWhiteSpace(config.SauceLabs?.AccessKey))
        {
          throw new Exception("SauceLabs credentials (Username and AccessKey) are required when ExecutionType is 'remote'.");
        }

        if (string.IsNullOrWhiteSpace(config.SauceLabs.Region))
        {
          throw new Exception("SauceLabs Region is required in SauceLabsSettings.json when ExecutionType is 'remote'");
        }
      }
    }

    public bool IsValidForRemoteExecution()
    {
      return ExecutionType?.ToLower() == "remote"
          && SauceLabs != null
          && !string.IsNullOrWhiteSpace(SauceLabs.Username)
          && !string.IsNullOrWhiteSpace(SauceLabs.AccessKey)
          && !string.IsNullOrWhiteSpace(SauceLabs.Region);
    }
  }

  public class SauceLabsCredentials
  {
    public string Username { get; set; }
    public string AccessKey { get; set; }
    public string Region { get; set; }
    public string ScreenResolution { get; set; }
  }
}
