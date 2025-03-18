import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { DesignationTakeoffSearchComponent } from './designation-takeoff-search.component';
import { DesignationTakeoffSearchConfigFactoryService } from '../../services/designation-takeoff-search-config-factory.service';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HcuiTakeoffCoreFeatureModule } from '@hcworkspace/hcui/takeoff/core/feature';
import { MockModule, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { AssembliesTakeoffApi } from '@hcworkspace/hcui/takeoff/assemblies/api';

describe('DesignationTakeoffSearchComponent', () => {
  let component: DesignationTakeoffSearchComponent;
  let fixture: ComponentFixture<DesignationTakeoffSearchComponent>;
  let designationTakeoffSearchConfigFactoryService: DesignationTakeoffSearchConfigFactoryService;

  beforeEach(async () => {
    designationTakeoffSearchConfigFactoryService = MockService(DesignationTakeoffSearchConfigFactoryService, {
      searchProviderConfigs$: of([]),
    });

    const assembliesTakeoffApi = MockService(AssembliesTakeoffApi, {
      designationSelectedForTakeoff: () => {}
    });

    await TestBed.configureTestingModule({
      imports: [
        DesignationTakeoffSearchComponent,
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        MockModule(HcuiTakeoffCoreFeatureModule),
      ],
      declarations: [],
      providers: [
        { provide: DesignationTakeoffSearchConfigFactoryService, useValue: designationTakeoffSearchConfigFactoryService },
        { provide: AssembliesTakeoffApi, useValue: assembliesTakeoffApi },
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DesignationTakeoffSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set providerConfigs', () => {
      const mockConfigs: ContentSearchProviderConfig[] = [
        { providerName: 'test', providerKey: 'test', searchAdapter: null, components: {} } as ContentSearchProviderConfig,
      ];
      designationTakeoffSearchConfigFactoryService.searchProviderConfigs$ = of(mockConfigs);

      component.ngOnInit();

      component.providerConfigs$.subscribe((configs) => {
        expect(configs).toBeDefined();
        expect(configs.length).toBe(1);
        expect(configs[0].providerName).toBe('test');
        
      });
    });
  });

  describe('onTakeoffClicked', () => {
    it('should call designationSelectedForTakeoff on the assembly facade', () => {
      const assembliesTakeoffApi = TestBed.inject(AssembliesTakeoffApi);
      jest.spyOn(assembliesTakeoffApi, 'designationSelectedForTakeoff');

      component.onTakeoffClicked(<any>{providerKey: 'key_test', item: {id: '123456', name: 'test_name'}});

      expect(assembliesTakeoffApi.designationSelectedForTakeoff).toHaveBeenCalledWith('key_test','123456','test_name');
    });
  });
});