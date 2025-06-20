import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { DesignationTakeoffSearchComponent } from './designation-takeoff-search.component';
import { DesignationTakeoffSearchConfigFactoryService } from '../../services/designation-takeoff-search-config-factory.service';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { AssemblyCategory } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { AssemblyTakeoffPanelComponent } from '../../components/assembly-takeoff-panel/assembly-takeoff-panel.component';
import { Component, Input } from '@angular/core';

@Component({
    selector: 'mep-takeoff-search',
    template: '' // Empty template or minimal implementation
    ,
    standalone: false
})
class MockTakeoffSearchComponent {
  @Input() providerConfigs: ContentSearchProviderConfig[] = [];
}

describe('DesignationTakeoffSearchComponent', () => {
  let component: DesignationTakeoffSearchComponent;
  let fixture: ComponentFixture<DesignationTakeoffSearchComponent>;
  let designationTakeoffSearchConfigFactoryService: DesignationTakeoffSearchConfigFactoryService;

  beforeEach(async () => {
    designationTakeoffSearchConfigFactoryService = MockService(DesignationTakeoffSearchConfigFactoryService, {
      searchProviderConfigs$: of([]),
    });

    const assemblyFacade = MockService(AssemblyFacade);

    await TestBed.configureTestingModule({
      imports: [
        DesignationTakeoffSearchComponent,
        MockTakeoffSearchComponent,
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
      ],
      declarations: [
        MockComponent(AssemblyTakeoffPanelComponent),
        
      ],
      providers: [
        { provide: DesignationTakeoffSearchConfigFactoryService, useValue: designationTakeoffSearchConfigFactoryService },
        { provide: AssemblyFacade, useFactory: () => assemblyFacade },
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
      const assemblyFacade = TestBed.inject(AssemblyFacade);
      jest.spyOn(assemblyFacade, 'assemblySelectedForTakeoff').mockImplementation();

      component.onTakeoffClicked(<any>{providerKey: 'key_test', item: {id: '123456', name: 'test_name'}});

      expect(assemblyFacade.assemblySelectedForTakeoff).toHaveBeenCalledWith('key_test','123456','test_name', AssemblyCategory.Designation);
    });
  });
});