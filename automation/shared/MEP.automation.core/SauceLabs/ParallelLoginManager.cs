using System.Collections.Concurrent;
using System.Linq;
using MEP.automation.core.Configuration;
using System;
using System.Threading;

namespace MEP.automation.core
{
  /// <summary>
  /// Manages a pool of dedicated login IDs for use in parallel test execution.
  /// It ensures that only one session/thread uses a specific login ID at a time.
  /// </summary>
  public static class ParallelLoginManager
  {
    // Login ID reserved exclusively for local/sequential runs
    private const string LocalSequentialLoginId = "LcSelenium";

    // Queue of available RegionIndustryIds (Logins) for PARALLEL execution.
    // A ConcurrentQueue is used because multiple threads might try to claim a login simultaneously.
    private static readonly ConcurrentQueue<string> AvailableLogins;

    // Mapping from the thread/session ID to the login it's currently using.
    // A ConcurrentDictionary is used for thread-safe tracking of which login is currently taken by which session.
    private static readonly ConcurrentDictionary<string, string> SessionLoginMap = new ConcurrentDictionary<string, string>();

    static ParallelLoginManager()
    {
      // 1. Get all login IDs from the configuration
      var allConfigLoginIds = ConfigurationHelper.EnvironmentConfiguration.Logins
                                  .Select(l => l.RegionIndustryId)
                                  .ToList();

      // 2. Filter the list to include ONLY the four specified users
      // These are the only four users allowed to be used in the parallel pool.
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

    /// <summary>
    /// Returns the ID designated for local/sequential test runs.
    /// </summary>
    public static string GetLocalLoginId()
    {
      return LocalSequentialLoginId;
    }

    /// <summary>
    /// Attempts to acquire an available login ID from the pool for a given session.
    /// It waits and retries if all logins are currently in use.
    public static string AcquireLoginForSession(string sessionId)
    {
      string loginId;

      // --- RESTORED: Wait and Retry Logic (Total wait time: 5 minutes) ---
      const int WaitTimeMs = 15000; // 15 seconds wait time per attempt
      const int MaxRetries = 20;    // 5 minutes / 15 seconds = 20 attempts

      for (int i = 0; i < MaxRetries; i++)
      {
        // Attempt to dequeue the next available login
        if (AvailableLogins.TryDequeue(out loginId))
        {
          // Successfully claimed a login
          // Map the session ID to the acquired login ID for tracking.
          SessionLoginMap.TryAdd(sessionId, loginId);
          return loginId;
        }

        // If no login was found, wait 15 seconds before trying again.
        if (i < MaxRetries - 1)
        {
          Thread.Sleep(WaitTimeMs);
        }
      }
      // --- END Wait and Retry Logic ---

      // Handle case where all retries failed after 5 minutes
      throw new InvalidOperationException(
          "No unique logins available. The parallel pool (LcSelenium, LcPerformance, LcQaDaniel, LcQaRyan) is exhausted " +
          "after waiting for 5 minutes."
      );
    }

    /// <summary>
    /// Releases the login ID currently held by the session back into the available pool.
    /// This is typically called at the end of a test run (e.g., in an AfterScenario hook).
    /// </summary>
    public static void ReleaseLoginFromSession(string sessionId)
    {
      string loginId;
      if (SessionLoginMap.TryRemove(sessionId, out loginId))
      {
        AvailableLogins.Enqueue(loginId);
      }
    }

    /// <summary>
/// Returns the total number of unique logins available in the parallel pool.
/// Used primarily for logging and capacity checks.
/// </summary>
public static int GetPoolCapacity()
{
    // The capacity is the number of available logins PLUS the number of logins currently in use.
    // This value is constant after the static constructor runs (in this implementation).
    return AvailableLogins.Count + SessionLoginMap.Count;
}
  }
}
