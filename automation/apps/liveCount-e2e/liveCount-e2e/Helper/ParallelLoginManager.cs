using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace liveCount_e2e.Helper
{
  public static class ParallelLoginManager
  {
    // Queue of available RegionIndustryIds (Logins)
    private static readonly ConcurrentQueue<string> AvailableLogins;

    private static readonly object LockObject = new object();

    // Mapping from the thread/session ID to the login it's currently using
    private static readonly ConcurrentDictionary<string, string> SessionLoginMap;

    static ParallelLoginManager()
    {
      // Initialize the pool with all the RegionIndustryIds from your config
      var allLogins = new List<string>
        {
            "LcSelenium", "LcPerformance", "LcQaDaniel", "LcQaRyan"
        };

      AvailableLogins = new ConcurrentQueue<string>(allLogins);
      SessionLoginMap = new ConcurrentDictionary<string, string>();
    }

    // Method called at the start of a test session (e.g., in a Scenario Hook)
    public static string AcquireLoginForSession(string sessionId)
    {
      string loginId;

      // Attempt to dequeue the next available login
      if (AvailableLogins.TryDequeue(out loginId))
      {
        // Successfully claimed a login, map it to the current session ID
        SessionLoginMap.TryAdd(sessionId, loginId);
        return loginId;
      }

      // Handle case where all logins are in use (critical for debugging)
      throw new InvalidOperationException("Not enough unique logins available for the number of parallel sessions configured.");
    }

    // Method called at the end of a test session (e.g., in an AfterScenario Hook)
    public static void ReleaseLoginFromSession(string sessionId)
    {
      string loginId;
      if (SessionLoginMap.TryRemove(sessionId, out loginId))
      {
        // Return the login back to the available queue
        AvailableLogins.Enqueue(loginId);
      }
    }
  }
}
