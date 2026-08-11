import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { DesignationTakeoffSearchComponent } from './designation-takeoff-search.component';
import { DesignationTakeoffSearchConfigFactoryService } from '../../services/designation-takeoff-search-config-factory.service';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { AssemblyTakeoffPanelComponent } from '../../components/assembly-takeoff-panel/assembly-takeoff-panel.component';
import { Component, Input, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';

@Component({
  selector: 'mep-takeoff-search',
  template: '', // Empty template or minimal implementation
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class MockTakeoffSearchComponent {
  @Input() providerConfigs: ContentSearchProviderConfig[] = [];
}

describe('DesignationTakeoffSearchComponent', () => {
  let component: DesignationTakeoffSearchComponent;
  let fixture: ComponentFixture<DesignationTakeoffSearchComponent>;
  let designationTakeoffSearchConfigFactoryService: DesignationTakeoffSearchConfigFactoryService;
  let coreTakeoffApi: CoreTakeoffApi;

  beforeEach(async () => {
    designationTakeoffSearchConfigFactoryService = MockService(DesignationTakeoffSearchConfigFactoryService, {
      searchProviderConfigs$: of([]),
    });

    const assemblyFacade = MockService(AssemblyFacade);
    coreTakeoffApi = MockService(CoreTakeoffApi, {
      takeoffFinished$: EMPTY,
    });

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
      declarations: [MockComponent(AssemblyTakeoffPanelComponent)],
      providers: [
        {
          provide: DesignationTakeoffSearchConfigFactoryService,
          useValue: designationTakeoffSearchConfigFactoryService,
        },
        { provide: AssemblyFacade, useFactory: () => assemblyFacade },
        { provide: CoreTakeoffApi, useFactory: () => coreTakeoffApi },
        provideZoneChangeDetection(),
      ],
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
        {
          providerName: 'test',
          providerKey: 'test',
          searchAdapter: null,
          components: {},
        } as ContentSearchProviderConfig,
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
    it('should call designationSelectedForTakeoff on the assembly facade and set isTakeoffPanelVisible on true', () => {
      const assemblyFacade = TestBed.inject(AssemblyFacade);
      jest.spyOn(assemblyFacade, 'assemblySelectedForTakeoff').mockImplementation();

      component.onTakeoffClicked(<any>{ providerKey: 'key_test', item: { id: '123456', name: 'test_name' } });

      expect(assemblyFacade.assemblySelectedForTakeoff).toHaveBeenCalledWith(
        'key_test',
        '123456',
        'test_name',
        AssemblyCategory.Designation
      );
      expect(component.isTakeoffPanelVisible).toBeTruthy();
    });
  });
  describe('constructor', () => {
    it('should set isTakeoffPanelVisible to false when takeoffFinished$ emits', () => {
      const takeoffFinishedSubject = new Subject<void>();
      coreTakeoffApi.takeoffFinished$ = takeoffFinishedSubject.asObservable();

      fixture = TestBed.createComponent(DesignationTakeoffSearchComponent);
      component = fixture.componentInstance;

      component.isTakeoffPanelVisible = true;

      takeoffFinishedSubject.next(null);
      expect(component.isTakeoffPanelVisible).toBeFalsy();
    });
  });
});
