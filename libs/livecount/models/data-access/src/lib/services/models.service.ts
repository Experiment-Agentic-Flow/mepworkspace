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
          "name" : "Model1",
          "thumbnailPath" : ".pdf",
          "status":1,
          "createdDate":"21/06/23",        
        },
        {
          "name" : "Model2",
          "thumbnailPath" : ".pdf",
          "status":2,
          "createdDate":"21/06/23",        
        },
        {
          "name" : "Model0",
          "thumbnailPath" : ".pdf",
          "status":0,
          "createdDate":"21/06/23",        
        },
      ]
      return models; 
    }
  }