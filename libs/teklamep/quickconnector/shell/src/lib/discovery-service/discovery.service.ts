import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { IContentProviderService } from '../interfaces/content-provider-interface';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
import { UserConfig } from '../user-config/user-config';
import { Entity } from '../util/element-model';
import { map } from 'rxjs/operators';
import * as errorUtil from '@hcworkspace/teklamep/shared/utils/error-config';
import 'rxjs/add/observable/of'
import 'rxjs/add/observable/forkJoin';

@Injectable({
  providedIn: 'root'
})
export class DiscoveryService implements IContentProviderService {

  constructor(
    private client: HttpClient,
    private handlerService: ErrorHandlerService,
    @Inject('discoveryApiUrl') private discoveryApiUrl: string) 
  {
    this.discoveryApiUrl = discoveryApiUrl;
  }

  getComponents(ids: string[]) : Observable<Entity[]> {
    if (ids.length < 1){
      return null;
    }

    const entities:Entity[] = [];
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

  mapEntity(topazEntitiy: any): Entity {
    if (topazEntitiy == null || topazEntitiy.contributors == null || topazEntitiy.contributors.length < 1) {
      // show error
      this.handlerService.showError(errorUtil.noDataError);
      return null;
    }

    const entity = new Entity();

    topazEntitiy.contributors.forEach(contributor => {
      if(contributor.provider === "stabi"){
        entity.id = topazEntitiy.componentId;
        entity.catalogArticleProperties = contributor.data.templateAttributes;
      }
    });

    return entity;
  }
}
