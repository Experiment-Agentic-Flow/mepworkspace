import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { LengthCountAssemblyComponent, LengthCountAssemblyDetail } from '@hcworkspace/shared/content/provider/model';
import { DiscoverySearchService } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { Observable, Subject, forkJoin, of } from 'rxjs';
import { map, switchMap, take, takeUntil } from 'rxjs/operators';
import { AssemblyLibraryDataAccessConfig } from '../config/assembly-library-data-access.config';
import { AssemblyLibrarySearchResponse } from '../models/assembly-library-search-response';
import { AssemblyLibraryFolderResponse } from '../models/assembly-library-folder-response';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

@Injectable({
  providedIn: 'root',
})
export class AssemblyLibrarySearchService {
  featureFlag_CT_TrimbleCreatorReplacement = false;

  constructor(
    private config: AssemblyLibraryDataAccessConfig,
    private httpClient: HttpClient,
    private licenseFacade: LicenseFacade,
    private discoverySearchService: DiscoverySearchService
  ) {
    this.licenseFacade.featureFlagData$.pipe(take(1)).subscribe(data => {
      this.featureFlag_CT_TrimbleCreatorReplacement = false;//data.CT_TrimbleCreatorReplacement;
    });
  }

  getAssembliesByKeywordSearch(
    rootFolderPath: string | string[],
    pageNumber: number,
    resultSetsize: number,
    searchString: string
  ): Observable<AssemblyLibrarySearchResponse> {
    return this.getRootFolders(rootFolderPath).pipe(
      switchMap((responses) => {
        let searchAssemblies$: Observable<AssemblyLibrarySearchResponse>[] = responses.map((response) => {
          const searchPathUri = this.featureFlag_CT_TrimbleCreatorReplacement ? `${this.config.assemblyServiceURI}/Assemblies/search` : `${this.config.assetServiceURI}/files/search`;
          const params = this.featureFlag_CT_TrimbleCreatorReplacement ? 
            new HttpParams()
              .set('description', searchString)
              .set('pageNumber', pageNumber) 
              .set('pageSize', resultSetsize):
            new HttpParams()
              .set('searchString', searchString)
              .set('size', resultSetsize)
              .set('verbose', false)
              .set('rootFolderId', response.id);
          return this.httpClient
            .get<any>(searchPathUri, {
              params,
            })
            .pipe(
              map((response) => {
                const searchResponse: AssemblyLibrarySearchResponse = 
                this.featureFlag_CT_TrimbleCreatorReplacement ? 
                {
                  totalItems: response.itemCount,
                  items: response.items.map((item) => this.mapItemToAssembly(item)),
                } : 
                {
                  totalItems: response.count,
                  items: response.files.map((fileItem) => this.mapFileToAssembly(fileItem)),
                };

                return searchResponse;
              })
            );
        });

        return forkJoin(searchAssemblies$).pipe(
          map((responses) => {
            const searchResponse: AssemblyLibrarySearchResponse = responses.reduce(
              (acc, response) => {
                acc.totalItems += response.totalItems;
                acc.items.push(...response.items);
                return acc;
              },
              { totalItems: 0, items: [] }
            );

            return searchResponse;
          })
        );
      })
    );
  }

  getRootFolders(rootFolderPath: string | string[]): Observable<AssemblyLibraryFolderResponse[]> {
    let params = new HttpParams();

    if (Array.isArray(rootFolderPath)) {
      rootFolderPath.forEach((path) => {
        params = params.append('SubFolders', path);
      });
    } else {
      params = params.append('SubFolders', rootFolderPath);
    }

    return this.httpClient.get<AssemblyLibraryFolderResponse[]>(`${this.config.assetServiceURI}/folders/root-folders`, {
      params,
    }).pipe(map((response) => response.sort((a, b) => a.name.localeCompare(b.name))));
  }

  getFoldersByParentId(parentId: string): Observable<AssemblyLibraryFolderResponse[]> {
    return this.httpClient.get<AssemblyLibraryFolderResponse[]>(`${this.config.assetServiceURI}/folders/${parentId}`);
  }

  getAssemblies(folderId: string, pageNumber: number, pageSize: number): Observable<AssemblyLibrarySearchResponse> {
    return this.httpClient.get(`${this.config.assetServiceURI}/files/folder/${folderId}`).pipe(
      map((files: any[]) => {
        const index = (pageNumber - 1) * pageSize;
        const searchResponse: AssemblyLibrarySearchResponse = {
          totalItems: files.length,
          items: files.splice(index, pageSize).map((fileItem) => this.mapFileToAssembly(fileItem)),
        };

        return searchResponse;
      })
    );
  }

  private mapFileToAssembly(file): LengthCountAssemblyDetail {
    let mappedData = <LengthCountAssemblyDetail>{};

    mappedData.assemblyId = file.id;
    mappedData.name = file.assetName;
    mappedData.assemblyType = file.assetType;
    mappedData.path = this.pruneAssemblyFolderPath(file.path);
    mappedData.downloadUrl = file.downloadUrl;
    mappedData.components = [];

    return mappedData;
  }

  private mapItemToAssembly(item: { id: string, description: string }): LengthCountAssemblyDetail {
    let mappedData = <LengthCountAssemblyDetail>{};

    mappedData.assemblyId = item.id;
    mappedData.name = item.description;
    mappedData.assemblyType = '';
    mappedData.path = '';
    mappedData.downloadUrl = '';
    mappedData.components = [];

    return mappedData;
  }

  pruneAssemblyFolderPath(path: string): string {
    const assembliesIndex = path.indexOf('assemblies/');
    let prunedPath = path;

    // Everything 'assemblies/' and before is information not useful to user and could confuse
    if (assembliesIndex > -1) {
      prunedPath = path.substring(assembliesIndex + 11);
    }

    // Final element in path is Guid that means nothing to most users
    const nameIndex = prunedPath.lastIndexOf('/');
    if (nameIndex > -1) {
      prunedPath = prunedPath.substring(0, nameIndex);
    }

    return prunedPath;
  }

  getAssemblyDetails(assemblyId): Observable<any> {
    return this.getAssembly(assemblyId).pipe(
      switchMap((assembly) => {
        return this.loadAssemblyComponentDetails(assembly);
      })
    );
  }

  // given an assembly, reload it components as discoveryItems and remap
  loadAssemblyComponentDetails(assembly: LengthCountAssemblyDetail): Observable<LengthCountAssemblyDetail> {
    const componentList = assembly.components.map((component) => component.componentId);
    return this.discoverySearchService.getMultipleItemsDetails(componentList).pipe(
      map((items) => {
        assembly.components = this.mapItemDetailsToAssemblyComponents(items, assembly.components);
        return assembly;
      })
    );
  }

  mapItemDetailsToAssemblyComponents(
    disoveryItems: DiscoveryItemResponse[],
    components: LengthCountAssemblyComponent[]
  ) {
    return components.map((component) => {
      // NOTE: This comment and the line that follows will be obsolete soon
      // As all assemblies in Assembly library are count, this needs to be count, regardless of it the component measure type is length
      component.calculationType = 'Count';

      return discoveryItemMapper.mapFromDiscoveryItemResponse(
        disoveryItems.find((x) => x.componentId === component.componentId),
        component
      );
    });
  }

  getAssembly(assemblyId): Observable<LengthCountAssemblyDetail> {
    return this.httpClient.get<any>(`${this.config.assemblyServiceURI}/assembly/${assemblyId}`);
  }
}
