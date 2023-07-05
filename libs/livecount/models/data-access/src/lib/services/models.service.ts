import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Model3D } from '@hcworkspace/livecount/models/model';
@Injectable({
  providedIn: 'root',
})
export class ModelsService {
  constructor() {}

  loadModels(estimateId: string): Observable<Model3D[]> {
    let models = of(this.mockData(estimateId));
    return models;
  }

  private mockData(estimateId: string): Model3D[] {
    let models: Model3D[] = [
      {
        id: 'id1',
        name: '3DModel1',
        thumbnailPath: 'mode1.png',
        status: 1,
        createdDate: '21/06/23',
        estimateId: estimateId,
      },
      {
        id: 'id2',
        name: '3DModel2',
        thumbnailPath: 'mode2.png',
        status: 2,
        createdDate: '21/06/23',
        estimateId: estimateId,
      },
      {
        id: 'id3',
        name: '3DModel3',
        thumbnailPath: 'model3.png',
        status: 0,
        createdDate: '21/06/23',
        estimateId: estimateId,
      },
    ];
    return models;
  }
}
