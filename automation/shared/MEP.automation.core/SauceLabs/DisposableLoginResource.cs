using MEP.automation.core.Configuration;
using System;
using TechTalk.SpecFlow;
using TechTalk.SpecFlow.Infrastructure;
using Xunit.Abstractions;

namespace MEP.automation.core.SauceLabs
{
  /// <summary>
  /// **GHOST LOCK FIX:** This class implements IDisposable to ensure the login license
  /// is always released, even if the test fails catastrophically during setup or execution.
  /// This is the core of the parallel resource queueing system.
  /// </summary>
  public class DisposableLoginResource : IDisposable
  {
    private readonly ScenarioContext _scenarioContext;
    private readonly ISpecFlowOutputHelper _outputHelper;
    private string _sessionId;

    public string LoginId { get; private set; }

    public DisposableLoginResource(ScenarioContext scenarioContext, ISpecFlowOutputHelper outputHelper)
    {
      // Assign injected context dependencies (ScenarioContext and Logger)
      this._scenarioContext = scenarioContext;
      this._outputHelper = outputHelper;

      LoginId = null;

      try
      {
        AcquireLogin();
      }
      catch (Exception ex)
      {
        // If acquisition (including 5-minute wait) fails, log the error and let the main hook fail gracefully.
        _outputHelper.WriteLine($"FATAL RESOURCE ACQUISITION FAILED: {ex.Message}");
      }
    }

    private void AcquireLogin()
    {
      // Checks if running remotely (Sauce Labs parallel) or locally (sequential)
      string executionType = SauceLabsExecutionTypeHelper.GetExecutionType();

      if (executionType.Equals("remote"))
      {
        // 1. Acquire License: This call contains the **5-minute wait/retry queueing logic**.
        _sessionId = Guid.NewGuid().ToString();
        LoginId = ParallelLoginManager.AcquireLoginForSession(_sessionId);

        // 2. Store IDs: Stores the unique login and session tracker for subsequent hooks.
        // The ScenarioRegionIndustry key is used by the main setup hook to find the user.
        _scenarioContext.Set(LoginId, "ScenarioRegionIndustry");
        _scenarioContext.Set(_sessionId, "UniqueSessionId");

        _outputHelper.WriteLine($"[PARALLEL] Acquired unique login: {LoginId}");
      }
      else
      {
        // Sequential Execution: Bypasses the concurrent lock manager.
        LoginId = ParallelLoginManager.GetLocalLoginId();

        // Use RegisterInstanceAs for local runs to match assumed prior injection method.
        _scenarioContext.ScenarioContainer.RegisterInstanceAs(LoginId, "ScenarioRegionIndustry");
        _outputHelper.WriteLine($"[LOCAL] Using default login: {LoginId}");
      }
    }

    /// <summary>
    /// **CRITICAL CLEANUP:** This method is guaranteed to run by the XUnit/SpecFlow runner 
    /// upon test completion or failure, ensuring the license is released.
    /// </summary>
    public void Dispose()
    {
      // Only attempt release if running parallel
      string executionType = SauceLabsExecutionTypeHelper.GetExecutionType();

      if (executionType.Equals("remote"))
      {
        try
        {
          // Check if the license ID was successfully stored in the context
          if (_scenarioContext.ContainsKey("UniqueSessionId"))
          {
            // Retrieve the session ID and call the static release method.
            string sessionId = _scenarioContext.Get<string>("UniqueSessionId");
            ParallelLoginManager.ReleaseLoginFromSession(sessionId);
            _outputHelper.WriteLine($"[PARALLEL] Released unique login for session: {sessionId}");
          }
        }
        catch (Exception ex)
        {
          // Logs failure to release license, preventing a crash from stopping the runner.
          System.Diagnostics.Debug.WriteLine($"GHOST LOCK ALERT: License release failed due to exception: {ex.Message}");
        }
      }
    }
  }
}
