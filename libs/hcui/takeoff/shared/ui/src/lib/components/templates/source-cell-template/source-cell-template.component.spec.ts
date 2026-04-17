import { TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection, signal } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { DxTemplateHost, DxTemplateModule } from 'devextreme-angular';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { AssemblyCategory, Catalog } from '@hcworkspace/data-models/estimate-models';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MockService } from 'ng-mocks';
import { SourceCellTemplateComponent } from './source-cell-template.component';

class MockDxTemplateHost {
  setTemplate(): void {}
}

// Translations mirroring the app-level source map used at runtime.
// The template does {{ t(cell.value) }} with read: 'source', so 'TopazComponent' → source.TopazComponent.
const sourceTranslations: Record<string, string> = {
  TopazComponent: 'Trade Service',
  Topaz: 'Trade Service',
  Custom: 'Custom',
  EstimateAssembly: 'Estimate Assemblies',
  EstimateItems: 'Estimate Items',
  Luckins: 'Luckins',
  CustomLibrary: 'Custom Library',
  AssemblyLibrary: 'Assembly Library',
  Designation: 'Designation',
  Typical: 'Typicals',
};

describe('SourceCellTemplateComponent', () => {
  let translocoService: TranslocoService;

  beforeEach(async () => {
    // Replace the dynamic file importer with an inline stub so no file I/O occurs in tests.
    TestBed.overrideProvider(TRANSLOCO_SCOPE, {
      useValue: { scope: 'takeoffSharedUi', loader: { en: () => Promise.resolve({}) } },
      multi: true,
    });

    await TestBed.configureTestingModule({
      imports: [
        DxTemplateModule,
        SourceCellTemplateComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: { source: sourceTranslations } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        { provide: DxTemplateHost, useClass: MockDxTemplateHost },
        { provide: FeatureFlagsApi, useValue: MockService(FeatureFlagsApi, { isUkLicense: signal(false) }) },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    translocoService = TestBed.inject(TranslocoService);
  });

  it('should create the component', () => {
    const fixture = TestBed.createComponent(SourceCellTemplateComponent);
    const component = fixture.componentInstance;
    component.extensionMethods = {} as MEPExtensionMethods;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  // Verifies every key resolveKey() can return maps to its human-readable label via source.<key>.
  // *dxTemplate doesn't render in Angular's test environment, so TranslocoService is tested directly.
  // detectChanges() is intentionally absent: it triggers async scope loading and puts Transloco in a
  // loading state, making translate() return raw keys.
  describe('source translation path (cell.value → t(cell.value))', () => {
    beforeEach(() => {
      translocoService.setTranslation({ source: sourceTranslations }, 'en'); // load synchronously
    });

    it.each([
      ['TopazComponent', 'Trade Service'],
      ['Luckins', 'Luckins'],
      ['Custom', 'Custom'],
      ['EstimateAssembly', 'Estimate Assemblies'],
      ['EstimateItems', 'Estimate Items'],
      ['CustomLibrary', 'Custom Library'],
      ['AssemblyLibrary', 'Assembly Library'],
      ['Designation', 'Designation'],
      ['Typical', 'Typicals'],
    ])('translates cell.value "%s" to "%s"', (cellValue, expected) => {
      expect(translocoService.translate(`source.${cellValue}`)).toBe(expected);
    });
  });

  describe('resolveKey', () => {
    let component: SourceCellTemplateComponent;
    let featureFlagsApi: FeatureFlagsApi;

    beforeEach(() => {
      const fixture = TestBed.createComponent(SourceCellTemplateComponent);
      component = fixture.componentInstance;
      component.extensionMethods = {} as MEPExtensionMethods;
      featureFlagsApi = TestBed.inject(FeatureFlagsApi);
    });

    describe('Custom catalog', () => {
      it('returns EstimateAssembly when isAssembly is true', () => {
        expect(component.resolveKey({ catalog: Catalog.Custom, isAssembly: true, assemblyCategory: undefined })).toBe(
          Catalog.EstimateAssembly
        );
      });

      it('returns EstimateItems when isAssembly is false', () => {
        expect(component.resolveKey({ catalog: Catalog.Custom, isAssembly: false, assemblyCategory: undefined })).toBe(
          'EstimateItems'
        );
      });
    });

    describe('TopazComponent catalog', () => {
      it('returns Luckins for UK license', () => {
        featureFlagsApi.isUkLicense = signal(true);
        expect(
          component.resolveKey({ catalog: Catalog.TopazComponent, isAssembly: false, assemblyCategory: undefined })
        ).toBe(Catalog.Luckins);
      });

      it('returns TopazComponent for non-UK license', () => {
        featureFlagsApi.isUkLicense = signal(false);
        expect(
          component.resolveKey({ catalog: Catalog.TopazComponent, isAssembly: false, assemblyCategory: undefined })
        ).toBe(Catalog.TopazComponent);
      });
    });

    describe('ItemLibrary catalog', () => {
      it('returns CustomLibrary', () => {
        expect(
          component.resolveKey({ catalog: Catalog.ItemLibrary, isAssembly: false, assemblyCategory: undefined })
        ).toBe('CustomLibrary');
      });
    });

    describe('AssemblyLibrary catalog', () => {
      it('returns Designation when assemblyCategory is Designation', () => {
        expect(
          component.resolveKey({
            catalog: Catalog.AssemblyLibrary,
            isAssembly: false,
            assemblyCategory: AssemblyCategory.Designation,
          })
        ).toBe(AssemblyCategory.Designation);
      });

      it('returns AssemblyLibrary for non-Designation assembly category', () => {
        expect(
          component.resolveKey({ catalog: Catalog.AssemblyLibrary, isAssembly: false, assemblyCategory: undefined })
        ).toBe(Catalog.AssemblyLibrary);
      });
    });

    it('returns catalog as-is for unrecognised values', () => {
      expect(component.resolveKey({ catalog: 'SomeCatalog' as any, isAssembly: false, assemblyCategory: undefined })).toBe(
        'SomeCatalog'
      );
    });
  });
});
