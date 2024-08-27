import { Injectable } from "@angular/core";
import { Objects3DIdentifier } from "../models/objects-3D-Identifier";
import { Store } from "@ngrx/store";
import { QuantityTakeoffApi } from "libs/livecount/quantity-takeoff/api/src/quantity-takeoff-api";
import { Observable } from "rxjs";
import * as quantityTakeoffManagerQuery from '../+state/quantity-takeoff-manager/quantity-takeoff-manager.selectors';

@Injectable({
    providedIn: 'root',
})

export class QuantityTakeoffApiService implements QuantityTakeoffApi {
    objects3DToHighlight$: Observable<Objects3DIdentifier>;
    constructor(store: Store) {
        this.objects3DToHighlight$ = store.select(quantityTakeoffManagerQuery.getObjects3DToHighlight);
    }
}