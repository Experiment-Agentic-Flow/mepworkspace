
using Microsoft.Extensions.Configuration;

namespace MEP.automation.core.Configuration
{
  public class ConfigurationHelper
  {
    private static EnvironmentConfiguration environmentConfiguration = null;
    public static EnvironmentConfiguration EnvironmentConfiguration
    {
      get
      {
        if (environmentConfiguration == null)
        {
          SetApplicationConfiguration();
        }

        return environmentConfiguration;
      }

      private set
      {
        environmentConfiguration = value;
      }
    }

    private static void SetApplicationConfiguration()
    {
      //Could be a command line para
      //------------------------------------
      ConfigurationBuilder ExecutionEnvironmentBuilder = new ConfigurationBuilder();
      var config = ExecutionEnvironmentBuilder.AddJsonFile("AppExecutionEnv.json").Build();
      var envExeDetails = config["ExecutionEnvironment"];
      //-------------------------------------

      EnvironmentConfiguration = GetEnvConfig(envExeDetails);
    }

    private static EnvironmentConfiguration GetEnvConfig(string fileName)
    {
      ConfigurationBuilder envBuilder = new ConfigurationBuilder();
      EnvironmentConfiguration envConfig = new EnvironmentConfiguration();

      envBuilder.AddJsonFile(fileName);
      IConfigurationRoot configuration = envBuilder.Build();

      configuration.GetSection("Environment").Bind(envConfig);

      return envConfig;
    }
  }
}
