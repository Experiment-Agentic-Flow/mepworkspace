using Mep.Platform.Extensions.Azure.AppConfiguration;
using Mep.Platform.Models.Settings.Common.Test;
using Microsoft.Extensions.Configuration;

namespace MEP.automation.core.Configuration
{
  public class ConfigurationHelper
  {
    private static EnvironmentConfiguration _environmentConfiguration;

    public static EnvironmentConfiguration EnvironmentConfiguration
    {
      get
      {
        if (_environmentConfiguration == null)
        {
          SetApplicationConfiguration();
        }

        return _environmentConfiguration;
      }

      private set => _environmentConfiguration = value;
    }

    private static void SetApplicationConfiguration()
    {
      //Could be a command line para
      //------------------------------------
      ConfigurationBuilder executionEnvironmentBuilder = new ConfigurationBuilder();
      IConfigurationRoot appExecEnvConfig = executionEnvironmentBuilder.AddJsonFile("AppExecutionEnv.json").Build();
      //-------------------------------------

      EnvironmentConfiguration = GetEnvConfig(appExecEnvConfig);
    }

    public static string GetExecutionType()
    {
      // NOTE: This assumes SauceLabs/SauceLabsSettings.json is available at the root/output directory
      // and contains a structure like: {"RunSettings": {"ExecutionType": "remote|local"}}
      ConfigurationBuilder executionTypeBuilder = new ConfigurationBuilder();
      IConfigurationRoot configRoot = executionTypeBuilder.AddJsonFile("SauceLabs/SauceLabsSettings.json").Build();

      // Retrieve the execution type from the configuration structure
      return configRoot.GetSection("RunSettings")["ExecutionType"] ?? "local";
    }


    private static EnvironmentConfiguration GetEnvConfig(IConfigurationRoot appExecEnvConfig)
    {
      ConfigurationBuilder envBuilder = new ConfigurationBuilder();
      EnvironmentConfiguration envConfig = new EnvironmentConfiguration();

      string executionEnvironmentFileName = appExecEnvConfig["ExecutionEnvironment"];
      envBuilder.AddJsonFile(executionEnvironmentFileName);

      // Add the azure app configuration, if enabled
      bool isAzureAppConfigEnabled = SetupAzureAppConfig(appExecEnvConfig, envBuilder);

      IConfigurationRoot configurationRoot = envBuilder.Build();
      configurationRoot.GetSection("Environment").Bind(envConfig);

      if (isAzureAppConfigEnabled) {
        // Copy the credentials from Azure App Config to the EnvironmentConfiguration.Logins field
        SetupAzureAppConfigCredentials(envConfig, configurationRoot);
      }

      return envConfig;
    }

    private static bool SetupAzureAppConfig(IConfigurationRoot appExecEnvConfig, ConfigurationBuilder envBuilder)
    {
      string executionEnvironmentFileName = appExecEnvConfig["ExecutionEnvironment"];

      // If enabled, add the azure app configuration
      IConfigurationSection azureAppConfigSection = appExecEnvConfig.GetSection("UseAzureAppConfig");
      bool isAzureAppConfigEnabled = false;
      if (azureAppConfigSection.Exists())
      {
        isAzureAppConfigEnabled = azureAppConfigSection.Get<bool>();
        if (isAzureAppConfigEnabled)
        {
          string[] domains = appExecEnvConfig.GetSection("AzureAppConfigDomains").Get<string[]>();
          string[] namespaces = appExecEnvConfig.GetSection("AzureAppConfigNamespaces").Get<string[]>();
          string azureEnvironment = appExecEnvConfig.GetSection("AzureAppConfigEnvironment").Get<string>();

          envBuilder.UsePlatformAzureAppConfiguration(options => {
            options.LocalSettingsFiles = new[] { executionEnvironmentFileName };
            options.AddDomains(domains); // Needed for the @trimbleautomation credentials
            options.AddNamespaces(namespaces);
            options.Environment = azureEnvironment;
          });
        }
      }

      return isAzureAppConfigEnabled;
    }

    private static void SetupAzureAppConfigCredentials(EnvironmentConfiguration envConfig, IConfigurationRoot configurationRoot)
    {
      // Take the credentials from Azure App Config if they are not already set in the configuration file
      foreach (var login in envConfig.Logins)
      {
        string azureAppConfigKey = login.AzureAppConfigKey;
        if (string.IsNullOrWhiteSpace(azureAppConfigKey))
        {
          continue;
        }

        TestAccountCredentials azureTestAccountCredentials = configurationRoot.GetSection(azureAppConfigKey).Get<TestAccountCredentials>();
        if (string.IsNullOrWhiteSpace(login.UserName))
        {
          // Use the username from Azure App Config if not already set in the configuration file
          login.UserName = azureTestAccountCredentials.Username;
        }
        if (string.IsNullOrWhiteSpace(login.Password))
        {
          // Use the password from Azure App Config if not already set in the configuration file
          login.Password = azureTestAccountCredentials.Password;
        }
      }
    }
  }
}
