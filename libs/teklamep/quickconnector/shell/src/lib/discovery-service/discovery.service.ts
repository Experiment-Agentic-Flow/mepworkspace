import { Inject, Injectable } from '@angular/core';
import {Observable} from 'rxjs/Rx';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { IContentProviderService } from '../interfaces/content-provider-interface';
import { UserConfig } from '../user-config/user-config';
import { Entity } from '../util/element-model';
import { map } from 'rxjs/operators';
import 'rxjs/add/observable/of'

@Injectable({
  providedIn: 'root'
})
export class DiscoveryService implements IContentProviderService {

  constructor(private client: HttpClient, @Inject('discoveryApiUrl') private discoveryApiUrl: string) {
    this.discoveryApiUrl = discoveryApiUrl;
  }

  getComponents(ids: string[]) : Observable<Entity[]> {
    if (ids.length < 1){
      return;
    }

    let entities:Entity[] = [];
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        Authorization: `Bearer ${UserConfig.GetAccessToken}`
      })
    };

    const requests = [];

    ids.forEach(id => {
      requests.push(this.client.get(`${this.discoveryApiUrl}/${id}`, httpOptions));
    }); 

    return Observable.forkJoin(requests).pipe(map(result => {
      result.forEach(component => {
        entities.push(this.mapEntity(component));
      })
      return entities;
    }));
  }

  mapEntity(response: any): Entity {
    let entity = new Entity();

    response.contributors.forEach(contributor => {
      if(contributor.provider == "stabi"){
        entity = new Entity();
        entity.id = response.componentId;
        entity.catalogArticleProperties = contributor.data.templateAttributes;
        console.log(entity);
      }
    });

    return entity;
  }
}
