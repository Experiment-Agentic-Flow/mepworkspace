import { Inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { environmentDev } from '../../environments/environment.dev';
import { environmentProd } from '../../environments/environment.prod';
import { environmentProdEu } from '../../environments/environment.prod-eu';
import { environmentProdLocal } from '../../environments/environment.prod-local';
import { environmentProdLocalEu } from '../../environments/environment.prod-local-eu';
import { environmentStg } from '../../environments/environment.stg';
import { ISummaryDataAccessConfig } from './summary.config';

@Injectable({
  providedIn: 'root'
})
export class  SummaryConfigService {
  serviceConfig: ISummaryDataAccessConfig;
  
  constructor(
    @Inject('environment') private environment
  ){
    this.loadConfig();
  }

  loadConfig() {
    switch(this.environment) { 
      case 'dev': { 
         this.serviceConfig = environmentDev;
         break; 
      } 
      case 'stg': { 
        this.serviceConfig = environmentStg;
         break; 
      } 
      case 'prod': { 
        this.serviceConfig = environmentProd;
         break; 
      } 
      case 'prod-local': {
        this.serviceConfig = environmentProdLocal;
        break;
      }
      case 'prod-eu': {
        this.serviceConfig = environmentProdEu;
        break;
      }
      case 'prod-local-eu': {
        this.serviceConfig = environmentProdLocalEu;
        break;
      }
      default: { 
         this.serviceConfig = environment;
         break; 
      } 
   } 
  }
}