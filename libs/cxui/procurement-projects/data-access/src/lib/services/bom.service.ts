import { Injectable } from '@angular/core';
import { BomModel } from '@hcworkspace/cxui/procurement-projects/model';
import { of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class BomService {
  constructor() {}

  getBoms() {
    const bomList: BomModel[] = [
      {
        bomName: 'test BOM',
        bomDescription: 'Description of the test BOM',
        sourceType: 'Estimation MEP',
        createDate: new Date(),
        createdBy: 'John',
        lastUpdatedDate: new Date(),
        projectId: null,
      },
      {
        bomName: 'BOM 1234',
        bomDescription: 'wonderful serenity',
        sourceType: 'Estimation MEP',
        createDate: new Date(),
        createdBy: 'Caroline',
        lastUpdatedDate: new Date(),
        projectId: null,
      },
      {
        bomName: 'BOM 674',
        bomDescription: 'countless indescribable forms of the insects and flies',
        sourceType: 'Estimation MEP',
        createDate: new Date(),
        createdBy: 'William',
        lastUpdatedDate: new Date(),
        projectId: null,
      },
      {
        bomName: 'name',
        bomDescription: 'another BOM',
        sourceType: 'Estimation MEP',
        createDate: new Date(),
        createdBy: 'Oliver',
        lastUpdatedDate: new Date(),
        projectId: null,
      },
    ];
    return of(bomList);
  }
}
