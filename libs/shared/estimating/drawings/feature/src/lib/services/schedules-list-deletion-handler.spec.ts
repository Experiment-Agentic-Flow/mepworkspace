import { TestBed } from '@angular/core/testing';
import { of, take } from 'rxjs';
import { SchedulesListDeletionHandler } from './schedules-list-deletion-handler';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { featureScopeName } from '../transloco.scope';

describe('SchedulesListDeletionHandler', () => {
  let schedulesListDeletionHandler: SchedulesListDeletionHandler;
  let toastService: MepToastService;
  const translocoServiceStub: TranslocoService = <any>{
    selectTranslate(key) {
      return of(key);
    },
    translate(key) {
      return key;
    },
    config: {
      availableLangs: ['en-en'],
      defaultLang: 'en-en',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };

  beforeEach(() => {
    toastService = MockService(MepToastService);
    TestBed.configureTestingModule({
      providers: [
        SchedulesListDeletionHandler,
        { provide: MepToastService, useValue: toastService },
        { provide: TranslocoService, useFactory: () => MockService(TranslocoService, translocoServiceStub) },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: featureScopeName,
          },
          multi: true,
        },
      ],
    });

    schedulesListDeletionHandler = TestBed.inject(SchedulesListDeletionHandler);
  });

  it('should be created', () => {
    expect(schedulesListDeletionHandler).toBeTruthy();
  });

  it('canDelete should return false', (done) => {
    schedulesListDeletionHandler
      .canDelete(['id'])
      .pipe(take(1))
      .subscribe((value) => {
        expect(value).toBe(false);
        done();
      });
  });
});
