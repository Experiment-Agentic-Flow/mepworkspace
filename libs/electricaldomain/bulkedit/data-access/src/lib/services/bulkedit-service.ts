import { Inject, Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BulkEditDataAccessConfig } from '../config/bulkedit.config';
import { BulkEditEntity } from '../+state/bulkedit.models';
import { ApplyResponse } from '../../../../../common/data-access/src/lib/common.models';
import { TranslocoService } from '@jsverse/transloco';

@Injectable({
  providedIn: 'root',
})
export class BulkEditService {
  constructor(
    private httpClient: HttpClient,
    @Inject(BulkEditDataAccessConfig) private env: BulkEditDataAccessConfig,
    private translocoService: TranslocoService
  ) {}
}
