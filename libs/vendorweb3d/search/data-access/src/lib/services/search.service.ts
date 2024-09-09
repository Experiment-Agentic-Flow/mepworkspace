import { inject, Inject, Injectable } from '@angular/core';
import localforage from 'localforage';
import { Observable, of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { MaterialSchedule, TreeNode } from '../../../../model/src/lib/models/tree.model';
import { BUILDING_DATA_BASE_URI } from '@hcworkspace/vendorweb3d/search/tokens';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { IMAGES_FOLDER, USER_KEY, API_KEY } from './constants';

@Injectable({
  providedIn: 'root',
})
export class SearchService {
  private readonly treeCacheKey = 'treeData';

  constructor(
    protected httpClient: HttpClient = inject(HttpClient),
    @Inject(BUILDING_DATA_BASE_URI) private baseUri: string
  ) {}

  getTree(): Observable<TreeNode[]> {
    return this.httpClient.get<TreeNode>(`${this.baseUri}/v1/tree/fab-2020`, { headers: this.createHeaders() }).pipe(
      map((tree => tree.folders)),
      switchMap((tree) => {
        this.saveTreeToCache(tree);
        return of(tree);
      })
    );
  }

  getScheduleDataById(id: string): Observable<MaterialSchedule> {
    return this.httpClient.get<MaterialSchedule>(`${this.baseUri}/v2/schedules/${id}`, {
      headers: this.createHeaders(IMAGES_FOLDER.SYSQUE),
    });
  }

  getChildrenFromCache(parentId: string): Observable<TreeNode[]> {
    return new Observable((observer) => {
      localforage
        .getItem<TreeNode[]>(this.treeCacheKey)
        .then((tree) => {
          if (tree) {
            const node = this.findNode(tree, parentId);
            if (node && node.folders) {
              observer.next(node.folders);
            } else {
              observer.next([]);
            }
            observer.complete();
          } else {
            observer.error('Tree not found in cache');
          }
        })
        .catch((error) => observer.error(error));
    });
  }

  private findNode(tree: TreeNode[], id: string): TreeNode | undefined {
    for (const node of tree) {
      if (node.name === id) {
        return node;
      }
      if (node.folders) {
        const found = this.findNode(node.folders, id);
        if (found) {
          return found;
        }
      }
    }
    return undefined;
  }

  private saveTreeToCache(tree: TreeNode[]): void {
    localforage.setItem(this.treeCacheKey, tree);
    console.log(localforage.getItem<TreeNode[]>(this.treeCacheKey));
  }

  private getTreeFromCache(): Observable<TreeNode[]> {
    return new Observable((observer) => {
      localforage.getItem<TreeNode[]>(this.treeCacheKey).then(
        (tree) => {
          if (tree) {
            observer.next(tree);
            observer.complete();
          } else {
            observer.error('Tree not found in cache');
          }
        },
        (error) => observer.error(error)
      );
    });
  }

  private createHeaders(imagesFolder: string = ''): HttpHeaders {
    return new HttpHeaders()
      .append('Content-Type', 'application/json')
      .append('accept', 'application/json')
      .append('user-Key', USER_KEY)
      .append('api-key', API_KEY)
      .append('imagesFolder', imagesFolder);
  }
}
