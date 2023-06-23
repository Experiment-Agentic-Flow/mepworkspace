import { Injectable } from "@angular/core";
import { Observable, of } from "rxjs";
import { Model } from '@hcworkspace/livecount/models/model';
@Injectable({
    providedIn: 'root',
  })
  export class ModelsService {
    constructor(){}

    loadModels(estimateId:string):Observable<Model[]>{
        let models = of(this.mockData(estimateId));
        return models;
    }

    private mockData(estimateId:string):Model[]{
      let models:Model[] = [
        {
          "id":"id1",
          "name" : "3DModel1",
          "thumbnailPath" : "https://dev-content.mepdevelopment.com/mep-300000321148167-a0072d9772184dc6b95333f4bdee7022-thumb.png",
          "status":1,
          "createdDate":"21/06/23",    
          "estimateId": estimateId 
        },
        {
          "id":"id2",
          "name" : "3DModel2",
          "thumbnailPath" : "https://dev-content.mepdevelopment.com/mep-300000321148167-a0072d9772184dc6b95333f4bdee7022-thumb.png",
          "status":2,
          "createdDate":"21/06/23",   
          "estimateId": estimateId 

        },
        {
          "id":"id3",
          "name" : "3DModel3",
          "thumbnailPath" : "https://dev-content.mepdevelopment.com/mep-300000321148167-a0072d9772184dc6b95333f4bdee7022-thumb.png",
          "status":0,
          "createdDate":"21/06/23",  
          "estimateId": estimateId 
        },
      ]
      return models; 
    }
  }