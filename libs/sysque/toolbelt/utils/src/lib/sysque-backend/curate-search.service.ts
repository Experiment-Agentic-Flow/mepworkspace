/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { BackendService } from './backend.service';
import { BuildingDataApiService } from '../sysque-apis/building-data-api.service';
import { CurateSearchVm, QueryParams } from '../../../..//feature/src/lib/models/curate-search-vm';
import { DocumentResult } from '@hcworkspace/sysque/toolbelt/data-access';
import { ResultInformation } from '../../../../feature/src/lib/models/result-information';
import { Discipline } from '../../../../feature/src/lib/models/result-information';
import { Observable, forkJoin } from 'rxjs';
import { map } from 'rxjs/operators';
import { FittingTreeView, GlobalConstants } from '@hcworkspace/sysque/toolbelt/feature';
import { LocalStorageService } from '../local-storage/local-storage.service';

@Injectable({ providedIn: 'root' })
export class CurateSearchService {
  constructor(
    private backendService: BackendService,
    private buildDataApiService: BuildingDataApiService,
    private localStorageService: LocalStorageService
  ) {}

  public getCurateSearchOption(): Observable<any> {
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
    resetIndex: boolean,
    resultcount: number
  ): Promise<ResultInformation[]> {
    this.localStorageService.updateStorage('resultLength', 1);
    let count = 1000;
    const resultInformation: ResultInformation[] = [];
    var page = 0;
    const queries: QueryParams[] = [];
    if (fittingDataQuery.productDisciplineID?.length > 0) {
      fittingDataQuery.productDisciplineID?.forEach((productDisciplineID) => {
        const query = new QueryParams();
        query.SearchWords = fittingDataQuery.searchWords;
        query.RecordCount = count;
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
      // while (true) {
        var isFirstIteration = page <= 0;
        // resetIndex = page <= 0 ? resetIndex : false;
        const result = await this.buildDataApiService.GetFittingDataByQuery(query, resultcount, isFirstIteration);
        for (const doc of result) {
          if (doc.base64Image !== null || doc.base64Image !== undefined) {
            const resultInfo = await this.getResultInformation(doc);
            if (resultInfo) {
              resultInformation.push(resultInfo);
              this.localStorageService.updateStorage('resultLength', resultInformation.length % 100);
            }
            this.localStorageService.updateStorage('resultLength', 50);
          }
        }

        // fittingDataQuery.startRecordIndex = count * page;
        // if (resultInformation.length > 0 || result.length < count) {
        //   page = 0;
        //   this.localStorageService.updateStorage('resultLength', resultInformation.length % 100);

        //   break;
        // }

        // if (page >= 10) {
        //   break;
        // }

        // page++;
      // }
      if (queryIndex == queries.length - 1) {
        this.localStorageService.updateStorage('resultLength', 100);
        this.localStorageService.updateStorage('resultState', true);
      }
    });
    return resultInformation;
  }

  private validateTypeOfProject(fittingData: DocumentResult): boolean {
    const state = this.localStorageService.getStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
    const typeOfProject = state.systemList[0].unitType;
    if(fittingData.fittingUnitsName.toLocaleLowerCase() === typeOfProject.toLocaleLowerCase()){
      return true;
    }
    return false;
  }

  public async getResultInformation(fittingData: DocumentResult): Promise<ResultInformation | null> {
    const discipline: Discipline = this.getDiscipline(
      fittingData.installType,
      fittingData.componentGroup,
      fittingData.productDisciplineID
    );

    const resultInfo: ResultInformation = new ResultInformation();

    if ([Discipline.Electrical, Discipline.Hangers, Discipline.CableTray].includes(discipline) && this.validateTypeOfProject(fittingData)) {
      let path: string = fittingData.catalogLocation;
      resultInfo.ManufacturerResult = fittingData.manufacturerName;
      resultInfo.NameResult = fittingData.sysQueLongDescription;
      resultInfo.Path = path.substring(1);
      resultInfo.ImagePath = `data:image/png;base64,${fittingData.base64Image}`;
      resultInfo.Image = fittingData.base64Image;
      resultInfo.Discipline = discipline;
      resultInfo.FittingId = fittingData.fittingEntryID;
      resultInfo.FittingIdNumber = fittingData.fittingIDNumber;
      const sizes = await this.buildDataApiService.getSizeData(fittingData.fittingEntryID);
      resultInfo.sizes = this.getDataSource(sizes);
      return resultInfo;
    } else {
      return null;
    }
  }

  public getDataSource(sizes: string[]): { text: string; items?: { text: string }[] }[] {
    if (sizes[0] === '' || sizes.length === 0) {
      return [
        {
          text: 'Add to System',
        },
      ];
    }
    const items: any[] = [];
    sizes.forEach((i) => {
      items.push({ text: i });
    });
    return [
      {
        text: 'Add to System',
      },
      {
        text: 'Sizes',
        items: items,
      },
    ];
  }

  public getDiscipline(installType: string, componentGroup: string, productDisciplineId: number): Discipline {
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

  public getFittingSizes(documents: ResultInformation[]): Promise<ResultInformation[]> {
    documents.forEach(async (doc) => {
      this.buildDataApiService.getSizeData(doc.FittingId).then((data) => {
        doc.sizes = data;
      });
    });

    return Promise.all(documents);
  }

  public getResultInformationFromTreeViewFolderItems(treeViewItems: FittingTreeView[]): Promise<ResultInformation[]> {
    let items: any[] = [];

    for (let index = 0; index < treeViewItems?.length; index++) {
      const item = treeViewItems[index];
      let itemResultInformation = this.convertTreeViewItemToResultInformation(item);
      items.push(itemResultInformation);
    }
    return Promise.all(items);
  }

  public async convertTreeViewItemToResultInformation(
    treeViewItem: FittingTreeView
  ): Promise<ResultInformation | null> {
    let resultInformation = new ResultInformation();
    resultInformation.ManufacturerResult = treeViewItem.manufacturerName;
    resultInformation.NameResult = treeViewItem.text;
    resultInformation.ImagePath = 'data:image/png;base64,' + treeViewItem.image;
    resultInformation.Image = treeViewItem.image;
    resultInformation.Discipline = Discipline.None;
    resultInformation.FittingId = treeViewItem.fittingEntryID;
    resultInformation.FittingIdNumber = treeViewItem.fittingIDNumber;
    resultInformation.Path = this.getPathWithoutFile(treeViewItem.id);
    const sizes =
      treeViewItem.fittingEntryID == 0 ? [] : await this.buildDataApiService.getSizeData(treeViewItem.fittingEntryID);
    resultInformation.sizes = this.getDataSource(sizes);
    return resultInformation;
  }

  private getPathWithoutFile(path: string): string {
    let parts = path.split('\\');
    parts.pop();
    let newPath = parts.join('\\');
    return newPath;
  }
}
