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
    // **Role in Parallel:** Thread-safe collection ensuring only 4 licenses can be dequeued simultaneously.
    private static readonly ConcurrentQueue<string> AvailableLogins;

    // Mapping from the thread/session ID to the login it's currently using.
    // **Role in Parallel:** Tracks which unique login is currently locked by a Sauce Labs job.
    private static readonly ConcurrentDictionary<string, string> SessionLoginMap = new ConcurrentDictionary<string, string>();

    static ParallelLoginManager()
    {
      // Filters the available logins to include ONLY the 4 parallel-approved users.
      var allConfigLoginIds = ConfigurationHelper.EnvironmentConfiguration.Logins
                 .Select(l => l.RegionIndustryId)
                 .ToList();

      // Enforces the max concurrency limit (4) by filtering the initial pool.
      var allowedParallelLogins = allConfigLoginIds
                 .Where(id =>
                   id == "LcSelenium" ||
                   id == "LcPerformance" ||
                   id == "LcQaDaniel" ||
                   id == "LcQaRyan")
                 .ToList();

      // Throws an error if configuration doesn't meet the 4-license requirement.
      if (allowedParallelLogins.Count != 4)
      {
        throw new InvalidOperationException(
          $"Required parallel pool users are missing. Expected 4 users, found {allowedParallelLogins.Count}. " +
          $"Ensure LcSelenium, LcPerformance, LcQaDaniel, and LcQaRyan are configured."
        );
      }

      // Initializes the static pool used by all parallel threads.
      AvailableLogins = new ConcurrentQueue<string>(allowedParallelLogins);
    }

    /// <summary>
    /// Returns the ID designated for local/sequential test runs.
    /// **Role in Sequential:** Bypasses the queueing system entirely.
    /// </summary>
    public static string GetLocalLoginId()
    {
      return LocalSequentialLoginId;
    }

    /// <summary>
    /// **CRITICAL QUEUEING LOGIC:** Attempts to acquire a license, implementing a waiting period 
    /// for tests 5+ when the pool is exhausted.
    /// </summary>
    public static string AcquireLoginForSession(string sessionId)
    {
      string loginId;

      // --- Final Synchronous Wait/Retry Logic (Total wait time: 4 hours) ---
      const int WaitTimeMs = 5000; // 5 seconds wait time per attempt (LOW for thread stability)
      const int MaxRetries = 2880;    // 4 hours / 5 seconds = 2,880 attempts (Buffer for long execution)

      // 1. Initial Quick Check (Fast Path)
      if (AvailableLogins.TryDequeue(out loginId))
      {
        // Success: Lock the acquired login to the thread's session ID.
        SessionLoginMap.TryAdd(sessionId, loginId);
        return loginId;
      }

      // 2. Post-Quick Check Failsafe (Small buffer to manage thread contention)
      Thread.Sleep(500); // Wait 0.5 seconds before starting main poll.

      for (int i = 0; i < MaxRetries; i++)
      {
        // Attempt to dequeue the next available login
        if (AvailableLogins.TryDequeue(out loginId))
        {
          // Success: Lock the acquired login to the thread's session ID.
          SessionLoginMap.TryAdd(sessionId, loginId);
          return loginId;
        }

        // If no login was found, wait 5 seconds before trying again.
        if (i < MaxRetries - 1)
        {
          // Use Thread.Sleep() synchronously, but for a shorter duration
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

      // Handle case where all retries failed after 4 hours
      throw new InvalidOperationException(
     "FATAL RESOURCE ACQUISITION FAILED: No unique logins available. The parallel pool (LcSelenium, LcPerformance, LcQaDaniel, LcQaRyan) is exhausted " +
     "after waiting for 4 hours."
   );
    }

    /// <summary>
    /// **CRITICAL RELEASE:** Returns the license held by the session back to the available pool.
    /// </summary>
    public static void ReleaseLoginFromSession(string sessionId)
    {
      // Attempts to find and remove the unique session ID and retrieve the login ID.
      string loginId;
      if (SessionLoginMap.TryRemove(sessionId, out loginId))
      {
        // Success: License is returned to the ConcurrentQueue for the next waiting thread.
        AvailableLogins.Enqueue(loginId);
      }
    }

    /// <summary>
    /// Returns the total number of unique logins available in the parallel pool.
    /// </summary>
    public static int GetPoolCapacity()
    {
      // Returns the fixed concurrency limit (4).
      return AvailableLogins.Count + SessionLoginMap.Count;
    }
  }
}
