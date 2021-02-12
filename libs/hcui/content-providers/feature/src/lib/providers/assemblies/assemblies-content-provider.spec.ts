import { TestBed } from '@angular/core/testing';
import { AssembliesSearchAdapter } from '@hcworkspace/hcui/content-providers/assemblies/data-access';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';
import { scopeName } from '../../transloco.scope';
import { AssembliesContentProvider } from './assemblies-content-provider';

describe('AssembliesContentProvider', () => {
  beforeEach(() => {
    const mockSearchAdapter = {};

    const translocoServiceStub: TranslocoService = <any>{
      events$: of({ type: 'translationLoadSuccess', payload: { scope: scopeName } }),
      translate(item) {
        return item;
      },
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        AssembliesContentProvider,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: AssembliesSearchAdapter, useFactory: () => mockSearchAdapter },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(AssembliesContentProvider);

    expect(subject).toBeDefined();
  });

  describe('Content Search Configuration', () => {
    it('should configure the content provider name', () => {
      const subject = TestBed.inject(AssembliesContentProvider);

      expect(subject.contentSearchConfig.providerName).toBeDefined();
    });

    it('should configure the provider key to match that of the provider', () => {
      const subject = TestBed.inject(AssembliesContentProvider);

      expect(subject.contentSearchConfig.providerKey).toEqual(subject.providerKey);
    });

    it('should configure the content search adapter', () => {
      const mockAdapter = TestBed.inject(AssembliesSearchAdapter);
      const subject = TestBed.inject(AssembliesContentProvider);

      expect(subject.contentSearchConfig.searchAdapter).toBe(mockAdapter);
    });

    describe('Results Component Configuration', () => {
      it('should display the Assembly Description column', () => {
        const subject = TestBed.inject(AssembliesContentProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'assemblyName',
              caption: 'contentProviders.assemblies.assemblyDescription',
            },
          ])
        );
      });
    });
  });
});
