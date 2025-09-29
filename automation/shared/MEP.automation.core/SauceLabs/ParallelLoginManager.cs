using System.Collections.Concurrent;
using System.Linq;
using MEP.automation.core.Configuration;
using System;

namespace MEP.automation.core
{
  public static class ParallelLoginManager
  {
    // Login ID reserved exclusively for local/sequential runs
    private const string LocalSequentialLoginId = "LcSelenium";

    // Queue of available RegionIndustryIds (Logins) for PARALLEL execution
    private static readonly ConcurrentQueue<string> AvailableLogins;

    // Mapping from the thread/session ID to the login it's currently using
    private static readonly ConcurrentDictionary<string, string> SessionLoginMap = new ConcurrentDictionary<string, string>();

    static ParallelLoginManager()
    {
      // 1. Get all login IDs from the configuration
      var allConfigLoginIds = ConfigurationHelper.EnvironmentConfiguration.Logins
                                  .Select(l => l.RegionIndustryId)
                                  .ToList();

      // 2. Filter the list to include ONLY the four specified users
      var allowedParallelLogins = allConfigLoginIds
                                  .Where(id =>
                                      id == "LcSelenium" ||
                                      id == "LcPerformance" ||
                                      id == "LcQaDaniel" ||
                                      id == "LcQaRyan")
                                  .ToList();

      // Check if all 4 required logins are present
      if (allowedParallelLogins.Count != 4)
      {
        throw new InvalidOperationException(
            $"Required parallel pool users are missing. Expected 4 users, found {allowedParallelLogins.Count}. " +
            $"Ensure LcSelenium, LcPerformance, LcQaDaniel, and LcQaRyan are configured."
        );
      }

      // The concurrent queue now contains ONLY the four allowed users for parallel locking
      AvailableLogins = new ConcurrentQueue<string>(allowedParallelLogins);
    }

    public static string GetLocalLoginId()
    {
      return LocalSequentialLoginId;
    }

    // Called by BeforeScenario in remote execution
    public static string AcquireLoginForSession(string sessionId)
    {
      string loginId;

      if (AvailableLogins.TryDequeue(out loginId))
      {
        SessionLoginMap.TryAdd(sessionId, loginId);
        return loginId;
      }

      throw new InvalidOperationException(
          "No unique logins available. The parallel pool (LcSelenium, LcPerformance, LcQaDaniel, LcQaRyan) is exhausted."
      );
    }

    // Called by AfterScenario in remote execution
    public static void ReleaseLoginFromSession(string sessionId)
    {
      string loginId;
      if (SessionLoginMap.TryRemove(sessionId, out loginId))
      {
        AvailableLogins.Enqueue(loginId);
      }
    }
  }
}
