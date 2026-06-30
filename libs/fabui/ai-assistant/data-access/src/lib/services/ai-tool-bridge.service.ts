import { inject, Injectable, NgZone } from '@angular/core';
import { Router } from '@angular/router';
import { LocalTools } from '@trimble-agentic-external-npm-local/agentic-platform-sdk-iframe-typescript';

/**
 * Bridges the Trimble Agentic Studio tool callbacks to Angular state and routing.
 *
 * All callbacks must run inside NgZone to trigger Angular change detection.
 * This service is injected into AiAssistantPanelComponent and called from the
 * onBeforeRun hook of listenToChatUi before each agent run.
 */
@Injectable({ providedIn: 'root' })
export class AiToolBridgeService {
  private readonly router = inject(Router);
  private readonly ngZone = inject(NgZone);

  /**
   * Returns the set of local (UI-side) tools to give the agent before each run.
   * Tools are re-evaluated per run so the current route context is always fresh.
   */
  buildLocalTools(): LocalTools {
    return {
      runTime: {
        navigate_to_projects: {
          definition: {
            name: 'navigate_to_projects',
            description: 'Navigate the user to the Projects list page.',
            parameters: { type: 'object', properties: {}, required: [] },
          },
          callback: async () => {
            await this.ngZone.run(() => this.router.navigate(['/projects']));
            return 'Navigated to the projects list page.';
          },
        },

        navigate_to_project: {
          definition: {
            name: 'navigate_to_project',
            description: 'Open the detail page for a specific project.',
            parameters: {
              type: 'object',
              properties: {
                projectId: { type: 'string', description: 'The ID of the project to open.' },
              },
              required: ['projectId'],
            },
          },
          callback: async ({ projectId }) => {
            await this.ngZone.run(() => this.router.navigate(['/projects', projectId]));
            return `Opened project ${projectId}.`;
          },
        },

        apply_project_search: {
          definition: {
            name: 'apply_project_search',
            description:
              'Search the projects list by a keyword. Navigates to /projects and sets the search query.',
            parameters: {
              type: 'object',
              properties: {
                keyword: { type: 'string', description: 'The keyword to search projects by.' },
              },
              required: ['keyword'],
            },
          },
          callback: async ({ keyword }) => {
            await this.ngZone.run(() =>
              this.router.navigate(['/projects'], {
                queryParams: { q: keyword },
                queryParamsHandling: 'merge',
              })
            );
            return `Applied project search: "${keyword}".`;
          },
        },

        apply_project_sort: {
          definition: {
            name: 'apply_project_sort',
            description: 'Sort the projects list by a specific field and order.',
            parameters: {
              type: 'object',
              properties: {
                sortField: {
                  type: 'string',
                  description:
                    'Field to sort by. Options: name, number, createdat, status, estimatedcompletion, actualcompletion.',
                },
                sortOrder: {
                  type: 'string',
                  enum: ['asc', 'desc'],
                  description: 'Sort direction.',
                },
              },
              required: ['sortField', 'sortOrder'],
            },
          },
          callback: async ({ sortField, sortOrder }) => {
            await this.ngZone.run(() =>
              this.router.navigate(['/projects'], {
                queryParams: { sort: sortField, order: sortOrder },
                queryParamsHandling: 'merge',
              })
            );
            return `Sorted projects by ${sortField} ${sortOrder}.`;
          },
        },

        set_project_view_mode: {
          definition: {
            name: 'set_project_view_mode',
            description: 'Switch the projects list between grid, list, and table view modes.',
            parameters: {
              type: 'object',
              properties: {
                mode: {
                  type: 'string',
                  enum: ['grid', 'list', 'table'],
                  description: 'The view mode to switch to.',
                },
              },
              required: ['mode'],
            },
          },
          callback: async ({ mode }) => {
            await this.ngZone.run(() =>
              this.router.navigate(['/projects'], {
                queryParams: { view: mode },
                queryParamsHandling: 'merge',
              })
            );
            return `Switched project list to ${mode} view.`;
          },
        },

        navigate_to_workpackages: {
          definition: {
            name: 'navigate_to_workpackages',
            description: 'Open the work packages list for a specific project.',
            parameters: {
              type: 'object',
              properties: {
                projectId: {
                  type: 'string',
                  description: 'The project ID whose work packages to show.',
                },
              },
              required: ['projectId'],
            },
          },
          callback: async ({ projectId }) => {
            await this.ngZone.run(() =>
              this.router.navigate(['/projects', projectId, 'work-packages'])
            );
            return `Opened work packages for project ${projectId}.`;
          },
        },

        open_create_project_dialog: {
          definition: {
            name: 'open_create_project_dialog',
            description:
              'Open the Create Project dialog. Navigates to /projects and sets the action=create query param which the page listens for.',
            parameters: { type: 'object', properties: {}, required: [] },
          },
          callback: async () => {
            await this.ngZone.run(() =>
              this.router.navigate(['/projects'], {
                queryParams: { action: 'create' },
                queryParamsHandling: 'merge',
              })
            );
            return 'Opened create project dialog.';
          },
        },
      },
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
        {
          description: 'Current application URL',
          value: this.router.url,
        },
      ],
    };
  }
}
