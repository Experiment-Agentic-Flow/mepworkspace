import { Injectable } from '@angular/core';
import { dialogMap } from '../../../feature/src/lib/constants/global-constants';
import { of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class BackendService {
     popupRoutingValue = '';

    sendPopupRouting(route:string){
        const values = Array.from(dialogMap.values());
        const keys = Array.from(dialogMap.keys());        
        if(values.filter(v=> v === route).length > 0){
            const routingKey =   keys.find(key => dialogMap.get(key) === route);
            this.popupRoutingValue = `dialog/${routingKey}`;;

            // here use real backend service to send routingValue to backend
            console.log(`will be redirected to backend:  ${this.popupRoutingValue}`);

          }

        // will be replaced with real backend response
        return of("OK");

    }
    
}