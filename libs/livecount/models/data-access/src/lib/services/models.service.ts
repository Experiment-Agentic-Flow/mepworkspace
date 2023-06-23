import { Injectable } from "@angular/core";
import { Observable, of } from "rxjs";

@Injectable({
    providedIn: 'root',
  })
  export class ModelsService {
    constructor(){}

    loadModels(estimateId:string):Observable<any[]>{
        let models = of(this.mockData());
        return models;
    }

    private mockData():any[]{
      let models = [
        {
          "id":"id1",
          "name" : "3DModel1",
          "thumbnailPath" : "https://dev-content.mepdevelopment.com/mep-300000321148167-a0072d9772184dc6b95333f4bdee7022-thumb.png",
          "status":1,
          "createdDate":"21/06/23",        
        },
        {
          "id":"id2",
          "name" : "3DModel2",
          "thumbnailPath" : "https://dev-content.mepdevelopment.com/mep-300000321148167-a0072d9772184dc6b95333f4bdee7022-thumb.png",
          "status":2,
          "createdDate":"21/06/23",        
        },
        {
          "id":"id3",
          "name" : "3DModel3",
          "thumbnailPath" : "https://dev-content.mepdevelopment.com/mep-300000321148167-a0072d9772184dc6b95333f4bdee7022-thumb.png",
          "status":0,
          "createdDate":"21/06/23",        
        },
      ]
      return models; 
    }
  }