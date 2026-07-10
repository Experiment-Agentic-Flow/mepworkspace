import { inject, Injectable, NgZone } from '@angular/core';
import { Router } from '@angular/router';
import { type RuntimeToolConfig } from '@trimble-agentic-external-npm-local/agentic-platform-sdk-iframe-typescript';

/**
 * Provides the set of local (UI-side) runtime tool definitions and callbacks
 * for the Trimble Agentic Studio agent.
 *
 * All callbacks must run inside NgZone to trigger Angular change detection.
 * Inject this service into AiToolBridgeService to build the LocalTools object.
 */
@Injectable({ providedIn: 'root' })
export class AiToolsService {
  private readonly router = inject(Router);
  private readonly ngZone = inject(NgZone);

  getRunTimeTools(): Record<string, RuntimeToolConfig> {
    return {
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
        callback: async (args: Record<string, unknown>) => {
          const projectId = args['projectId'] as string;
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
        callback: async (args: Record<string, unknown>) => {
          const keyword = args['keyword'] as string;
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
        callback: async (args: Record<string, unknown>) => {
          const sortField = args['sortField'] as string;
          const sortOrder = args['sortOrder'] as string;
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
        callback: async (args: Record<string, unknown>) => {
          const mode = args['mode'] as string;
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
        callback: async (args: Record<string, unknown>) => {
          const projectId = args['projectId'] as string;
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
    };
  }
}
