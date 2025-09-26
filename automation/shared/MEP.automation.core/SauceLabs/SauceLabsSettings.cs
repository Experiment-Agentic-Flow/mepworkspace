namespace MEP.automation.core
{
  public class ConfigRoot
  {
    public RunSettings RunSettings { get; set; }
  }

  public class RunSettings
  {
    public string Browser { get; set; }
    public string BrowserVersion { get; set; }
    public string ExecutionType { get; set; }
    public bool ParallelExecution { get; set; }
    public string PlatformName { get; set; }
    public SauceLabsSettings SauceLabs { get; set; }
  }

  public class SauceLabsSettings
  {
    public string AccessKey { get; set; }
    public string Region { get; set; }
    public string screenResolution { get; set; }
    public string Username { get; set; }
  }
}
