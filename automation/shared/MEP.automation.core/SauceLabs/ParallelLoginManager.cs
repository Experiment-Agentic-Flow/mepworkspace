using System.Collections.Concurrent;
using System.Linq;
using MEP.automation.core.Configuration;
using System;
using System.Threading;
using System.Threading.Tasks;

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
    public static string AcquireLoginForSession(string sessionId)
    {
      string loginId;

      // --- 1. Initial Quick Check (Fast Path) ---
      if (AvailableLogins.TryDequeue(out loginId))
      {
        SessionLoginMap.TryAdd(sessionId, loginId);
        return loginId;
      }

      // 🎯 CRITICAL FIX: Introduce a one-time "polite" delay to stagger the threads.
      // This prevents all 296 waiting threads from hitting the check/sleep loop at the exact same moment.
      Thread.Sleep(500); // Wait 0.5 seconds before starting the main wait loop.

      // --- 2. Main Synchronous Wait/Retry Logic (15 minutes) ---
      const int WaitTimeMs = 5000; // 5 seconds wait time per attempt (LOW for stability)
      const int MaxRetries = 2880;    // 15 minutes / 5 seconds = 180 attempts

      for (int i = 0; i < MaxRetries; i++)
      {
        // Attempt to dequeue the next available login
        if (AvailableLogins.TryDequeue(out loginId))
        {
          // Successfully claimed a login
          SessionLoginMap.TryAdd(sessionId, loginId);
          return loginId;
        }

        // If no login was found, wait 5 seconds before trying again.
        if (i < MaxRetries - 1)
        {
          Thread.Sleep(WaitTimeMs);
        }
      }
      // --- END Final Synchronous Wait/Retry Logic ---

      // 3. Post-Loop Failsafe Check (To catch any license freed at the final moment)
      if (AvailableLogins.TryDequeue(out loginId))
      {
        SessionLoginMap.TryAdd(sessionId, loginId);
        return loginId;
      }

      // Handle case where all retries failed after 15 minutes
      throw new InvalidOperationException(
          "FATAL RESOURCE ACQUISITION FAILED: No unique logins available. The parallel pool (LcSelenium, LcPerformance, LcQaDaniel, LcQaRyan) is exhausted " +
          "after waiting for 15 minutes."
      );
    }
    /// <summary> THIS ONE IS GOOD
    /// Attempts to acquire an available login ID from the pool for a given session.
    /// It waits and retries if all logins are currently in use.
    //public static string AcquireLoginForSession(string sessionId)
    //{
    //  string loginId;

    //  // The current constants are correct for 15-minute wait (180 retries * 5s)
    //  const int WaitTimeMs = 5000;
    //  const int MaxRetries = 180;

    //  // --- FINAL STRUCTURAL FIX: Add a brief, final buffer of attempts ---

    //  for (int i = 0; i < MaxRetries; i++)
    //  {
    //    // 1. Attempt to dequeue the next available login
    //    if (AvailableLogins.TryDequeue(out loginId))
    //    {
    //      // Successfully claimed a login
    //      SessionLoginMap.TryAdd(sessionId, loginId);
    //      return loginId;
    //    }

    //    // 2. If no login was found, wait 5 seconds before trying again.
    //    if (i < MaxRetries - 1)
    //    {
    //      Thread.Sleep(WaitTimeMs);
    //    }
    //  }

    //  // --- NEW: Post-Loop Final Acquisition Attempt (The failsafe) ---
    //  // If the loop finished but a license was freed in the last 5 seconds, claim it now.
    //  if (AvailableLogins.TryDequeue(out loginId))
    //  {
    //    SessionLoginMap.TryAdd(sessionId, loginId);
    //    return loginId;
    //  }
    //  // --- END Final Acquisition Attempt ---

    //  // Handle case where all retries failed after 15 minutes
    //  throw new InvalidOperationException(
    //      "FATAL RESOURCE ACQUISITION FAILED: No unique logins available. The parallel pool (LcSelenium, LcPerformance, LcQaDaniel, LcQaRyan) is exhausted " +
    //      "after waiting for 15 minutes." // Updated message to reflect 15 minutes
    //  );
    //}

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
