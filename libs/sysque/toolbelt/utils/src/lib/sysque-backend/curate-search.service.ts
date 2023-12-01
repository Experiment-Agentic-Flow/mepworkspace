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
          doc.base64Image= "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"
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
      // resultInfo.Path = 'data:image/png;base64,' + fittingData.base64Image;
      resultInfo.Path = "assets/img/ItemImage.png";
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
