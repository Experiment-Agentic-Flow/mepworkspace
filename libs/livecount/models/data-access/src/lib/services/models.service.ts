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
          "thumbnailPath" : "Model1_thumb.rvt",
          "status":1,
          "createdDate":"21/06/23",        
        },
        {
          "id":"id2",
          "name" : "3DModel2",
          "thumbnailPath" : "Model2_thumb.rvt",
          "status":2,
          "createdDate":"21/06/23",        
        },
        {
          "id":"id3",
          "name" : "3DModel3",
          "thumbnailPath" : "Model3_thumb.rvt",
          "status":0,
          "createdDate":"21/06/23",        
        },
      ]
      return models; 
    }
  }