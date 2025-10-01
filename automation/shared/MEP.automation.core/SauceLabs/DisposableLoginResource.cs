using MEP.automation.core.Configuration;
using System;
using TechTalk.SpecFlow;
using TechTalk.SpecFlow.Infrastructure;
using Xunit.Abstractions;

namespace MEP.automation.core.SauceLabs
{
  public class DisposableLoginResource : IDisposable
  {
    private readonly ScenarioContext _scenarioContext;
    //private readonly ITestOutputHelper _outputHelper;
    private readonly ISpecFlowOutputHelper _outputHelper;
    private string _sessionId;

    public string LoginId { get; private set; } // The unique login ID acquired

    public DisposableLoginResource(ScenarioContext scenarioContext, ISpecFlowOutputHelper outputHelper)
    {
      // 1. CRITICAL FIX: Assign injected parameters to the private fields first.
      this._scenarioContext = scenarioContext;
      this._outputHelper = outputHelper;

      // Initialize LoginId to null/empty string as the default state
      LoginId = null;

      try
      {
        // Attempt to acquire the login license (includes the 5-minute wait/retry loop)
        AcquireLogin();
      }
      catch (Exception ex)
      {
        // Log the severe failure details
        // NOTE: This relies on the _outputHelper being successfully assigned above.
        _outputHelper.WriteLine($"FATAL RESOURCE ACQUISITION FAILED: {ex.Message}");

        // The LoginId remains null, signaling failure to the main hook.
      }
    }

    private void AcquireLogin()
      {
        // NOTE: ConfigurationHelper and ParallelLoginManager must be accessible (via using directives)
        string executionType = ConfigurationHelper.GetExecutionType();

        if (executionType.Equals("remote"))
        {
          // This call includes the 5-minute wait/retry logic.
          _sessionId = Guid.NewGuid().ToString();
          LoginId = ParallelLoginManager.AcquireLoginForSession(_sessionId);

        // Store the necessary IDs for the WebDriverManager and for cleanup
        _scenarioContext.Set(LoginId, "ScenarioRegionIndustry");
        _scenarioContext.Set(_sessionId, "UniqueSessionId");

        _outputHelper.WriteLine($"[PARALLEL] Acquired unique login: {LoginId}");
        }
        else
        {
          // Local execution still uses the default user, bypassing the lock manager
          LoginId = ParallelLoginManager.GetLocalLoginId();
          _scenarioContext.ScenarioContainer.RegisterInstanceAs(LoginId, "ScenarioRegionIndustry");
          _outputHelper.WriteLine($"[LOCAL] Using default login: {LoginId}");
        }
      }

    public void Dispose()
    {
      // The only CRITICAL task: release the license.
      string executionType = ConfigurationHelper.GetExecutionType();

      if (executionType.Equals("remote"))
      {
        // Use a local try-finally for safety, in case the context is invalid.
        try
        {
          if (_scenarioContext.ContainsKey("UniqueSessionId"))
          {
            // Retrieve the ID using the simplest method available
            string sessionId = _scenarioContext.Get<string>("UniqueSessionId");

            // ⚠️ THE FINAL CRITICAL STEP: Release the license.
            ParallelLoginManager.ReleaseLoginFromSession(sessionId);
            _outputHelper.WriteLine($"[PARALLEL] Released unique login for session: {sessionId}");
          }
        }
        catch (Exception ex)
        {
          // Log the severe failure to debug ghost locks, but do NOT crash the runner.
          // A crash here prevents the test runner from moving to the next job.
          System.Diagnostics.Debug.WriteLine($"GHOST LOCK ALERT: License release failed due to exception: {ex.Message}");
        }
      }
    }
  }
  }
