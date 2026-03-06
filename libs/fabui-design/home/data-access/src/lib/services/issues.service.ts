import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { TRIMBLE_CONNECT_API_URI } from '@hcworkspace/shared/platform/tokens';
import { Observable, forkJoin, of, map, catchError, switchMap } from 'rxjs';
import { ToDo, Project as TCProject } from 'trimble-connect-sdk';
import { DashboardIssue, IssuePriority, PRIORITY_CONFIG } from '../models/dashboard.model';

export interface ProjectRef {
  tcProjectId: string;
  projectName: string;
  projectColor?: string;
}

@Injectable({ providedIn: 'root' })
export class IssuesService {
  constructor(
    @Inject(TRIMBLE_CONNECT_API_URI) private connectURI: string,
    private httpClient: HttpClient
  ) {}

  /**
   * Fetches the current user's Trimble Connect projects.
   */
  getUserProjects(): Observable<TCProject[]> {
    return this.httpClient
      .get<TCProject[]>(`${this.connectURI}/projects`)
      .pipe(
        catchError((err) => {
          console.warn('Failed to fetch user TC projects:', err?.status, err?.message);
          return of([]);
        })
      );
  }

  /**
   * Fetches all open issues/todos across the user's real TC projects.
   * Optionally cross-references with local project data for color mapping.
   */
  getAllUserIssues(localProjectMap?: Map<string, ProjectRef>): Observable<DashboardIssue[]> {
    return this.getUserProjects().pipe(
      switchMap((tcProjects) => {
        if (tcProjects.length === 0) return of([]);

        const projectRefs: ProjectRef[] = tcProjects.map((tcp) => {
          const localMatch = localProjectMap?.get(tcp.id ?? '');
          return {
            tcProjectId: tcp.id ?? '',
            projectName: localMatch?.projectName ?? tcp.name ?? 'Unknown Project',
            projectColor: localMatch?.projectColor,
          };
        });

        return this.getIssuesForProjects(projectRefs);
      })
    );
  }

  getIssuesForProjects(projects: ProjectRef[]): Observable<DashboardIssue[]> {
    if (projects.length === 0) {
      return of([]);
    }

    const requests = projects.map((project) =>
      this.httpClient
        .get<ToDo[]>(`${this.connectURI}/todos?projectId=${project.tcProjectId}`)
        .pipe(
          map((todos) => this.mapToDashboardIssues(todos, project)),
          catchError((err) => {
            console.warn(`Failed to fetch todos for project "${project.projectName}" (${project.tcProjectId}):`, err?.status, err?.message);
            return of([] as DashboardIssue[]);
          })
        )
    );

    return forkJoin(requests).pipe(
      map((results) => {
        const allIssues = ([] as DashboardIssue[]).concat(...results);
        return allIssues
          .sort((a: DashboardIssue, b: DashboardIssue) => {
            const aOrder = PRIORITY_CONFIG[a.priority]?.sortOrder ?? 99;
            const bOrder = PRIORITY_CONFIG[b.priority]?.sortOrder ?? 99;
            return aOrder - bOrder;
          })
          .slice(0, 10);
      })
    );
  }

  private mapToDashboardIssues(todos: ToDo[], project: ProjectRef): DashboardIssue[] {
    return todos
      .filter((todo) => todo.status !== 'CLOSED')
      .map((todo) => ({
        id: todo.id ?? '',
        title: todo.title ?? 'Untitled',
        description: todo.description,
        priority: (todo.priority as IssuePriority) ?? 'NORMAL',
        status: todo.status ?? 'NEW',
        dueDate: todo.dueDate,
        projectId: project.tcProjectId,
        projectName: project.projectName,
        projectColor: project.projectColor,
        createdOn: todo.createdOn,
      }));
  }
}
