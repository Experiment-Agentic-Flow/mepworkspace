import { DestroyRef, inject, Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { LocalTools } from '@trimble-agentic-external-npm-local/agentic-platform-sdk-iframe-typescript';
import { AiToolsService } from './ai-tools.service';

/**
 * Bridges the Trimble Agentic Studio tool callbacks to Angular state and routing.
 *
 * Tracks authentication state for use in the onBeforeRun run context.
 * Customer ID is read from shared customer state.
 * Delegates tool definitions and callbacks to AiToolsService.
 * This service is injected into AiAssistantPanelComponent and called from the
 * onBeforeRun hook of listenToChatUi before each agent run.
 */
@Injectable({ providedIn: 'root' })
export class AiToolBridgeService {
  private readonly destroyRef = inject(DestroyRef);
  private readonly aiToolsService = inject(AiToolsService);
  private readonly mepAuthenticateFacade = inject(MepAuthenticateFacade);
  private readonly customerFacade = inject(CustomerFacade);
  private accessToken: string = '';
  private customerId: string = '';
  private customerInitRequested = false;

  constructor() {
    this.mepAuthenticateFacade.sessionToken$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((sessionToken) => {
        this.accessToken = sessionToken?.accessToken ?? '';

        // On restored sessions, customer state can be empty until explicitly loaded.
        if (this.accessToken && !this.customerId && !this.customerInitRequested) {
          this.customerInitRequested = true;
          this.customerFacade.loadCustomersToSelect();
        }
      });

    this.customerFacade.customer$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((customer) => {
        this.customerId = customer?.accountId ?? '';

        if (this.customerId) {
          this.customerInitRequested = false;
        }
      });
  }

  getAccessToken = async (): Promise<string> => Promise.resolve(this.accessToken);

  /**
   * Returns the set of local (UI-side) tools to give the agent before each run.
   * Tools are re-evaluated per run so the current route context is always fresh.
   */
  buildLocalTools(): LocalTools {
    return {
      runTime: this.aiToolsService.getRunTimeTools(),
      global: {},
    };
  }

  /**
   * Returns an SDK-typed empty tools object for MCP-only runs.
   */
  buildEmptyTools(): LocalTools {
    return {
      runTime: {},
      global: {},
    };
  }

  /**
   * Returns the current routing context to inject into the agent before each run.
   * Gives the agent awareness of which page the user is currently on.
   */
  buildRunContext(): { context: Array<{ description: string; value: string }> } {
    return {
      context: [
        { description: 'customerId', value: this.customerId },
      ],
    };
  }
}
