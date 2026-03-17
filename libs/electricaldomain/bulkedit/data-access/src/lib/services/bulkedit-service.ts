import { Inject, Injectable, inject } from "@angular/core";
import { HttpClient } from '@angular/common/http';
import { BulkEditDataAccessConfig } from "../config/bulkedit.config";
import { BulkEditEntity } from "../+state/bulkedit.models";
import { ApplyResponse } from '../../../../../common/data-access/src/lib/common.models';
import { TranslocoService } from "@jsverse/transloco";
import { Observable } from 'rxjs';
import { DisplayableViewCable } from "../+state/bulkedit.models";
import { CableEntity, ViewCable } from '@hcworkspace/electricaldomain/cable/data-access';

const CABLE_ENDPOINT = 'cable';

@Injectable({
    providedIn: 'root'
})
export class BulkEditService{

  constructor(
    private httpClient: HttpClient,
    @Inject(BulkEditDataAccessConfig) private env: BulkEditDataAccessConfig,
    private translocoService: TranslocoService
  ) {}

  getBulkCables(projectId: string, cableIds?: string[]): Observable<DisplayableViewCable[]> {
    const lang = this.translocoService.getActiveLang() ?? this.translocoService.getDefaultLang();
    console.log('%cGetBulkCables URL:', 'background: black; color: Orange');
    const url = `${this.env.cableLogic_URI}/${CABLE_ENDPOINT}/getCables/${projectId}`;
    console.log(url);
    return this.httpClient.post<DisplayableViewCable[]>(url, cableIds ?? [], { headers: { 'Accept-Language': lang } });
  }

  /**
   * Gets cable options for the current state of a cable.
   * Same endpoint as CableService.getCableOptionsWithCurrentState — POSTs the ViewCable body.
   */
  getCableOptionsWithCurrentState(projectId: string, cableId: string, currentState: ViewCable): Observable<CableEntity> {
    const lang = this.translocoService.getActiveLang() ?? this.translocoService.getDefaultLang();
    console.log('%cGetCableOptionsWithCurrentState URL:', 'background: black; color: Orange');
    const url = `${this.env.cableLogic_URI}/${CABLE_ENDPOINT}/${projectId}/${cableId}`;
    console.log(url);
    return this.httpClient.post<CableEntity>(url, currentState, { headers: { 'Accept-Language': lang } });
  }
}
