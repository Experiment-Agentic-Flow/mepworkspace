import { catchError } from 'rxjs/operators';
import { Observable, of } from 'rxjs';
import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ToastService } from '@hcworkspace/toast';
import { FlatConfigView } from '../models/flatConfig.model';
import { PersistConfig } from '../../config/models/PersistConfig';
import { PersistConfigService } from '../../config/services/persist-config.service';
import { TakeoffPartView } from '../models/takeoffPart.model';

@Injectable({
  providedIn: 'root'
})
export class TicksheetService {

  constructor(@Inject(PersistConfigService) private env: PersistConfig, private httpClient: HttpClient, private toastService: ToastService) { }

  getConfiguredSystems(estimateId : string) : Observable<FlatConfigView[]> {
    return this.httpClient.get<FlatConfigView[]>(this.env.estimateURI + '/configure/listflat/' + estimateId).pipe(
      catchError(this.handleError('getFlatList', []))
    );
  }

  getSystemMaterialParts(id: string): Observable<TakeoffPartView[]> {
    return this.httpClient.get<TakeoffPartView[]>(this.env.estimateURI + '/ConfigureItem/systemmaterialparts/' + id).pipe(
      catchError(this.handleError('getFlatList', []))
    )
  }


  getAuditTrailByDrawingId(drawingId): Observable<any> {
    return this.httpClient.get(this.env.ticksheetURI + '/audit/' + drawingId).pipe(
      catchError(this.handleError('getAuditTrailByDrawingId', []))
    );
  }

  saveAuditTrail(audit): Observable<any> {
    return this.httpClient.put(this.env.ticksheetURI + '/audit/', audit).pipe(
      catchError(this.handleError('saveAuditTrail', []))
    );
  }

/**
* Handle Http operation that failed.
* Let the app continue.
* @param operation - name of the operation that failed
* @param result - optional value to return as the observable result
*/
private handleError<T>(operation = 'operation', result?: T) {
  return (error: any): Observable<T> => {

    // TODO: send the error to remote logging infrastructure
    console.error(error); // log to console instead

    // TODO: better job of transforming error for user consumption
    this.toastService.error(`${operation} failed: ${error.message}`);
    // Let the app keep running by returning an empty result.
    return of(result as T);
  };
}
  // getMockItems() {
  //   return [
  //     {
  //       id: 'itemid1',
  //       materialId: 12,
  //       name: 'Length of Pipe (steel)',
  //       type: 'length',
  //       sizes: ['sizeid1', 'sizeid2']
  //     },
  //     {
  //       id: 'itemid2',
  //       materialId: 12,
  //       name: 'Hangers (steel)',
  //       type: 'count',
  //       sizes: ['sizeid1', 'sizeid2']
  //     },
  //     {
  //       id: 'itemid3',
  //       materialId: 3,
  //       name: 'Length of Pipe (copper)',
  //       type: 'length',
  //       sizes: ['sizeid1', 'sizeid2']
  //     },
  //     {
  //       id: 'itemid4',
  //       materialId: 3,
  //       name: 'Hangers (copper)',
  //       type: 'count',
  //       sizes: ['sizeid1', 'sizeid2']
  //     },
  //     {
  //       id: 'itemid5',
  //       materialId: 1,
  //       name: 'Length of Pipe (carbon steel)',
  //       type: 'length',
  //       sizes: ['sizeid1', 'sizeid2']
  //     },
  //     {
  //       id: 'itemid6',
  //       materialId: 1,
  //       name: 'Hangers (carbon steel)',
  //       type: 'count',
  //       sizes: ['sizeid1', 'sizeid2']
  //     },
  //     {
  //       id: 'itemid7',
  //       materialId: 0,
  //       name: 'Length of Pipe (unobtanium)',
  //       type: 'length',
  //       sizes: ['sizeid3', 'sizeid4']
  //     },
  //     {
  //       id: 'itemid11',
  //       materialId: 2,
  //       name: 'Length of Pipe (cast iron)',
  //       type: 'length',
  //       sizes: ['sizeid3', 'sizeid4']
  //     },
  //     {
  //       id: 'itemid12',
  //       materialId: 3,
  //       name: 'Length of Pipe (copper)',
  //       type: 'length',
  //       sizes: ['sizeid3', 'sizeid4']
  //     },
  //     {
  //       id: 'itemid13',
  //       materialId: 4,
  //       name: 'Length of Pipe (CPVC)',
  //       type: 'length',
  //       sizes: ['sizeid3', 'sizeid4']
  //     },
  //     {
  //       id: 'itemid14',
  //       materialId: 5,
  //       name: 'Length of Pipe (ductile iron)',
  //       type: 'length',
  //       sizes: ['sizeid3', 'sizeid4']
  //     },
  //     {
  //       id: 'itemid14',
  //       materialId: 5,
  //       name: 'Length of Pipe (ductile iron)',
  //       type: 'length',
  //       sizes: ['sizeid3', 'sizeid4']
  //     },
  //     {
  //       id: 'itemid15',
  //       materialId: 6,
  //       name: 'Length of Pipe (galvanized steel)',
  //       type: 'length',
  //       sizes: ['sizeid3', 'sizeid4']
  //     },
  //     {
  //       id: 'itemid16',
  //       materialId: 7,
  //       name: 'Length of Pipe (malleable iron)',
  //       type: 'length',
  //       sizes: ['sizeid3', 'sizeid4']
  //     },
  //     {
  //       id: 'itemid17',
  //       materialId: 8,
  //       name: 'Length of Pipe (PEX)',
  //       type: 'length',
  //       sizes: ['sizeid3', 'sizeid4']
  //     },
  //     {
  //       id: 'itemid19',
  //       materialId: 9,
  //       name: 'Length of Pipe (Polyethylene)',
  //       type: 'length',
  //       sizes: ['sizeid3', 'sizeid4']
  //     },
  //     {
  //       id: 'itemid20',
  //       materialId: 10,
  //       name: 'Length of Pipe (PVC)',
  //       type: 'length',
  //       sizes: ['sizeid3', 'sizeid4']
  //     },
  //     {
  //       id: 'itemid21',
  //       materialId: 11,
  //       name: 'Length of Pipe (PVDF)',
  //       type: 'length',
  //       sizes: ['sizeid3', 'sizeid4']
  //     },
  //     {
  //       id: 'itemid22',
  //       materialId: 12,
  //       name: 'Length of Pipe (Stainless Steel)',
  //       type: 'length',
  //       sizes: ['sizeid3', 'sizeid4']
  //     },
  //     {
  //       id: 'itemid8',
  //       materialId: 0,
  //       name: 'Hangers (unobtanium)',
  //       type: 'count',
  //       sizes: ['sizeid3', 'sizeid4']
  //     }
  //   ];
  // }

  // getMockSizes() {
  //   return [
  //     {
  //       id: 'sizeid1',
  //       name: '1/2'
  //     },
  //     {
  //       id: 'sizeid2',
  //       name: '1/4'
  //     },
  //     {
  //       id: 'sizeid3',
  //       name: '1/8'
  //     },
  //     {
  //       id: 'sizeid4',
  //       name: '1/16'
  //     }
  //   ];
  // }

  getMockAuditTrail (drawingId) {
    return [
      // {
      //   id: 'auditid1',
      //   takeoffId: 'takeoffid1',
      //   annotationGroupId: null,
      //   systemId: 'systemid1',
      //   systemName: 'Chilled Water',
      //   systemColor: '#5484ed',
      //   materialId: 'steelid1',
      //   materialIcon: 'far fa-snowflake',
      //   itemId: 'itemid1',
      //   itemName: 'Length of Pipe (steel)',
      //   sizeId: 'sizeid1',
      //   type: 'length',
      //   quantity: 100
      // },
      // {
      //   id: 'auditid2',
      //   takeoffId: 'takeoffid2',
      //   annotationGroupId: null,
      //   systemId: 'systemid2',
      //   systemName: 'Fire Alarm',
      //   systemColor: '#dc2127',
      //   materialId: 'unobid2',
      //   materialIcon: 'fas fa-shield-alt',
      //   itemId: 'itemid8',
      //   itemName: 'Hangers (unobtanium)',
      //   sizeId: 'sizeid3',
      //   type: 'count',
      //   quantity: 5
      // }
    ];
  }

}
