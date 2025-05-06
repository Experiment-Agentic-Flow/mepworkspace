import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { ReplaySubject } from 'rxjs';
import { QuickAddsAssistantUploadsEffects } from './uploads.effects';
import { QuickAddsAssistantUploadsFacade } from './uploads.facade';

describe('HomePageEffects', () => {
  let actions$: ReplaySubject<any>;
  let effects: QuickAddsAssistantUploadsEffects;

  beforeEach(() => {
    const quickAddsAssistantUploadsFacadeStub = {};
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        QuickAddsAssistantUploadsEffects,
        { provide: QuickAddsAssistantUploadsFacade, useFactory: () => quickAddsAssistantUploadsFacadeStub },
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(QuickAddsAssistantUploadsEffects);
  });

  it('should be created', () => {
    const effects = TestBed.inject(QuickAddsAssistantUploadsEffects);
    expect(effects).toBeTruthy();
  });
});
