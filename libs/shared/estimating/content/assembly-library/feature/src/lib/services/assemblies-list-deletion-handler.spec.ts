import { TestBed } from '@angular/core/testing';
import { AssembliesListDeletionHandler } from './assemblies-list-deletion-handler';
import { take, of } from 'rxjs';
import { AssembliesService } from '@hcworkspace/shared/estimating/content/assembly-library/data-access';
import { MockService } from 'ng-mocks';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { featureScopeName } from '../transloco.scope';

describe('AssembliesListDeletionHandler', () => {
  let assembliesListDeletionHandler: AssembliesListDeletionHandler;
  let assembliesService: AssembliesService;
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
    assembliesService = MockService(AssembliesService);
    toastService = MockService(MepToastService);

    TestBed.configureTestingModule({
      providers: [
        AssembliesListDeletionHandler,
        { provide: AssembliesService, useValue: assembliesService },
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

    assembliesListDeletionHandler = TestBed.inject(AssembliesListDeletionHandler);
  });

  it('should be created', () => {
    expect(assembliesListDeletionHandler).toBeTruthy();
  });

  it('canDelete should call isDesignationInUse from assemblies service', (done) => {
    jest.spyOn(assembliesService, 'isDesignationInUse').mockReturnValue(of(false));

    assembliesListDeletionHandler
      .canDelete(['id'])
      .pipe(take(1))
      .subscribe((value) => {
        expect(value).toBe(true);
        done();
      });
  });

  it('canDelete should show a toast error if the designation is in use and cannot be deleted', (done) => {
    jest.spyOn(assembliesService, 'isDesignationInUse').mockReturnValue(of(true));
    jest.spyOn(toastService, 'error').mockReturnValue();
    const translocoServiceStub: TranslocoService = TestBed.inject(TranslocoService);
    jest.spyOn(translocoServiceStub, 'translate');

    assembliesListDeletionHandler
      .canDelete(['id'])
      .pipe(take(1))
      .subscribe((value) => {
        expect(value).toBe(false);
        done();
      });

    expect(toastService.error).toHaveBeenCalled();
    expect(translocoServiceStub.translate).toHaveBeenCalledWith(`${featureScopeName}.listDeletionRejected`);
  });
});
