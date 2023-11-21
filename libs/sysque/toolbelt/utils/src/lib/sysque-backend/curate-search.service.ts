import { Injectable, inject } from '@angular/core';
import { BackendService } from './backend.service';
import { BuildingDataApiService } from '../sysque-apis/building-data-api.service';
import { CurateSearchVm, QueryParams } from '../../../..//feature/src/lib/models/curate-search-vm';
import { DocumentResult } from '@hcworkspace/sysque/toolbelt/data-access';
import { Store } from '@ngrx/store';
import { hideShowMoreBtnAction } from '../../../../feature/src/lib/+state/toolbelt.actions';
import { ResultInformation } from '../../../../feature/src/lib/models/result-information';
import { Discipline } from '../../../../feature/src/lib/models/result-information';
import { Observable, forkJoin } from 'rxjs';
import { map } from 'rxjs/operators';
import query from 'devextreme/data/query';
@Injectable({ providedIn: 'root' })
export class CurateSearchService {
  constructor(
    private backendService: BackendService,
    private buildDataApiService: BuildingDataApiService,
    private store: Store
  ) {}

  getCurateSearchOption(): Observable<any> {
    const groups$ = this.backendService.getCurateGroups();
    const installTypes$ = this.backendService.getInstallTypes();
    const manufacturers$ = this.backendService.getManufacturers();
    const productTypes$ = this.backendService.getProductTypes();
    const subProductTypes$ = this.backendService.getSubProductTypes();
    const materialTypes$ = this.backendService.getMaterialTypes();

    /**
     * forkJoin operator waits for all observables to
     * complete before emitting the result.
     */
    return forkJoin({
      groups: groups$,
      installTypes: installTypes$,
      manufacturers: manufacturers$,
      productTypes: productTypes$,
      subProductTypes: subProductTypes$,
      materialTypes: materialTypes$,
    }).pipe(
      map((result) => {
        return result;
      })
    );
  }

  public async getFittingDataByQuery(
    fittingDataQuery: CurateSearchVm,
    resetIndex: boolean
  ): Promise<ResultInformation[]> {
    const resultInformation: ResultInformation[] = [];
    var page = 0;

    const queries: QueryParams[] = [];
    if (fittingDataQuery.productDisciplineID?.length > 0) {
      fittingDataQuery.productDisciplineID?.forEach((productDisciplineID) => {
        const query = new QueryParams();
        query.SearchWords = fittingDataQuery.searchWords;
        query.RecordCount = 1000;
        query.ComponentGroupID = fittingDataQuery.componentGroupID;
        query.FittingTypeID = productDisciplineID;
        query.InstallTypeID = fittingDataQuery.installTypeID;
        query.ManufacturerID = fittingDataQuery.manufacturerID;
        query.MaterialID = fittingDataQuery.materialID;
        query.Discontinued = false;
        queries.push(query);
      });
    } else {
      const query = new QueryParams();
      query.SearchWords = fittingDataQuery.searchWords;
      query.RecordCount = 1000;
      query.ComponentGroupID = fittingDataQuery.componentGroupID;
      query.InstallTypeID = fittingDataQuery.installTypeID;
      query.ManufacturerID = fittingDataQuery.manufacturerID;
      query.MaterialID = fittingDataQuery.materialID;
      query.Discontinued = false;
      queries.push(query);
    }

    queries.forEach(async (query, queryIndex) => {
      const id = queryIndex;
      while (true) {
        var isFirstIteration = page <= 0;
        resetIndex = page <= 0 ? resetIndex : false;
        const result = await this.buildDataApiService.GetFittingDataByQuery(query, queryIndex, resetIndex, isFirstIteration);

        for (const doc of result) {
          if (doc.base64Image !== null && doc.base64Image !== undefined) {
            const resultInfo = this.getResultInformation(doc);
            if (resultInfo) {
              resultInformation.push(resultInfo);
            }
          }
        }

        fittingDataQuery.startRecordIndex = 1000 * page;
        if (resultInformation.length > 0 || result.length < 1000) {
          page = 0;
          break;
        }

        page++;
      }
    });

    this.store.dispatch(hideShowMoreBtnAction({ mode: resultInformation.length < 1000 }));

    return resultInformation;
  }

  getResultInformation(fittingData: DocumentResult): ResultInformation | null {
    const discipline: Discipline = this.getDiscipline(
      fittingData.installType,
      fittingData.componentGroup,
      fittingData.productDisciplineID
    );

    const resultInfo: ResultInformation = new ResultInformation();

    if ([Discipline.Electrical, Discipline.Hangers, Discipline.CableTray].includes(discipline)) {
      resultInfo.ManufacturerResult = fittingData.manufacturerName;
      resultInfo.NameResult = fittingData.sysQueLongDescription;
      resultInfo.Path = 'data:image/png;base64,' + fittingData.base64Image;
      resultInfo.Discipline = discipline;
      resultInfo.FittingId = fittingData.fittingEntryID;
      resultInfo.FittingIdNumber = fittingData.fittingIDNumber;
      return resultInfo;
    } else {
      return null;
    }
  }

  getDiscipline(installType: string, componentGroup: string, productDisciplineId: number): Discipline {
    if (installType === 'Hanger' || componentGroup === 'Hangers') {
      return Discipline.Hangers;
    }

    /**
     * This uses a map for the productDisciplineId to Discipline mapping,
     * making it more readable and maintaining the same logic as switch statement.
     */
    const disciplineMap: Map<number, Discipline> = new Map([
      [2, Discipline.PlumbingPiping],
      [4, Discipline.Electrical],
      [5, Discipline.SheetMetal],
      [6, Discipline.Mep],
      [8, Discipline.Discontinued],
      [9, Discipline.CableTray],
    ]);

    return disciplineMap.get(productDisciplineId) || Discipline.None;
  }
}
