import { Inject, Injectable, inject } from "@angular/core";
import { HttpClient } from '@angular/common/http';
import { BulkEditDataAccessConfig } from "../config/bulkedit.config";
import { BulkEditEntity } from "../+state/bulkedit.models";
import { ApplyResponse } from '../../../../../common/data-access/src/lib/common.models';
import { TranslocoService } from "@jsverse/transloco";
import { Observable } from 'rxjs';
import { DisplayableViewCable } from "../+state/bulkedit.models";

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

  getBulkCables(projectId: string): Observable<DisplayableViewCable[]> {
    const lang = this.translocoService.getActiveLang() ?? this.translocoService.getDefaultLang();
    const url = `${this.env.cableLogic_URI}/${CABLE_ENDPOINT}/getCables/${projectId}`;
    return this.httpClient.get<DisplayableViewCable[]>(url, { headers: { 'Accept-Language': lang } });
  }
}
