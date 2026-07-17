import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import {
  TrackableChange,
  TrackableChangeAddRecord,
  TrackableChangeDeleteRecord,
  TrackableChangeUpdate,
} from '@hcworkspace/ecui/utils-common';
import { HttpErrorResponse } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class EstimateChangeNotifier {
  public readonly itemsAdded$ = new Subject<{ estimateId: string; trackableChanges: TrackableChangeAddRecord[] }>();
  public readonly itemsAddFailed$ = new Subject<{
    estimateId: string;
    trackableChanges: TrackableChangeAddRecord[];
    error: HttpErrorResponse;
  }>();
  public readonly itemsUpdated$ = new Subject<{ estimateId: string; trackableChanges: TrackableChangeUpdate[] }>();
  public readonly itemsUpdateFailed$ = new Subject<{
    estimateId: string;
    trackableChanges: TrackableChangeUpdate[];
    error: HttpErrorResponse;
  }>();
  public readonly itemsDeleted$ = new Subject<{
    estimateId: string;
    trackableChanges: TrackableChangeDeleteRecord[];
  }>();
  public readonly itemsDeleteFailed$ = new Subject<{
    estimateId: string;
    trackableChanges: TrackableChangeDeleteRecord[];
    error: HttpErrorResponse;
  }>();

  public readonly historyWriteFailed$ = new Subject<{
    estimateId: string;
    trackableChanges: TrackableChange[];
    error: HttpErrorResponse;
  }>();
  public readonly estimateWriteFailed$ = new Subject<{
    estimateId: string;
    trackableChanges: TrackableChange[];
    error: HttpErrorResponse;
  }>();
}
