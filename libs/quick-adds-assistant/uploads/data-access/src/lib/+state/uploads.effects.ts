import { Injectable } from '@angular/core';
import { Actions } from '@ngrx/effects';
import { QuickAddsAssistantUploadsFacade } from './uploads.facade';

@Injectable()
export class QuickAddsAssistantUploadsEffects {
  constructor(
    protected actions$: Actions,
    protected uploadsFacade: QuickAddsAssistantUploadsFacade
  ) {}
}