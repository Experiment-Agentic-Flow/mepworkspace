using liveCount_e2e.TestData;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Helper
{
  internal static class ScenarioContextExtensions
  {
    /// <summary>
    /// Returns the value of the "regionIndustry" argument passed in from the feature file for the current scenario.
    /// Returns null if the argument is not present.
    /// </summary>
    internal static string GetRegionIndustry(this ScenarioContext scenarioContext)
    {
      return scenarioContext.ScenarioInfo.Arguments["regionIndustry"]?.ToString();
    }

    /// <summary>
    /// Returns the value of the "unitOfMeasure" argument passed in from the feature file for the current scenario.
    /// Returns null if the argument is not present.
    /// </summary>
    internal static string GetUnitOfMeasure(this ScenarioContext scenarioContext)
    {
      return scenarioContext.ScenarioInfo.Arguments[UnitOfMeasurement.KEY]?.ToString();
    }

    /// <summary>
    /// Returns true if the current scenario is using one of the following arguments (passed in from the feature file):
    /// <list type="bullet">
    /// <item>regionIndustry = "LcSeleniumMetric"</item>
    /// <item>unitOfMeasure = "Metric (centimeters, meters)"</item>
    /// </list>
    /// </summary>
    internal static bool IsMetric(this ScenarioContext scenarioContext)
    {
      var regionIndustry = scenarioContext.GetRegionIndustry();
      if (regionIndustry == "LcSeleniumMetric")
      {
        return true;
      }

      var unitOfMeasure = scenarioContext.GetUnitOfMeasure();
      if (unitOfMeasure == UnitOfMeasurement.VALUE_METRIC)
      {
        return true;
      }

      return false;
    }
  }
}
