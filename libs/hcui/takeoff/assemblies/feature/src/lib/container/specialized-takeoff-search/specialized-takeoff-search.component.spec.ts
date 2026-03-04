import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { SpecializedTakeoffSearchComponent } from './specialized-takeoff-search.component';
import { SpecializedTakeoffSearchConfigFactoryService } from '../../services/specialized-takeoff-search-config-factory.service';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { AssemblyTakeoffPanelComponent } from '../../components/assembly-takeoff-panel/assembly-takeoff-panel.component';
import { Component, Input, provideZoneChangeDetection } from '@angular/core';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';

@Component({
  selector: 'mep-takeoff-search',
  template: '',
  standalone: false,
})
class MockTakeoffSearchComponent {
  @Input() providerConfigs: ContentSearchProviderConfig[] = [];
}

describe('SpecializedTakeoffSearchComponent', () => {
  let component: SpecializedTakeoffSearchComponent;
  let fixture: ComponentFixture<SpecializedTakeoffSearchComponent>;
  let specializedTakeoffSearchConfigFactoryService: SpecializedTakeoffSearchConfigFactoryService;
  let coreTakeoffFacade: CoreTakeoffFacade;

  beforeEach(async () => {
    specializedTakeoffSearchConfigFactoryService = MockService(SpecializedTakeoffSearchConfigFactoryService, {
      searchProviderConfigs$: of([]),
    });

    const assemblyFacade = MockService(AssemblyFacade);
    coreTakeoffFacade = MockService(CoreTakeoffFacade, {
      takeoffFinished$: EMPTY,
    });

    await TestBed.configureTestingModule({
      imports: [
        SpecializedTakeoffSearchComponent,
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
          provide: SpecializedTakeoffSearchConfigFactoryService,
          useValue: specializedTakeoffSearchConfigFactoryService,
        },
        { provide: AssemblyFacade, useFactory: () => assemblyFacade },
        { provide: CoreTakeoffFacade, useFactory: () => coreTakeoffFacade },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SpecializedTakeoffSearchComponent);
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
      specializedTakeoffSearchConfigFactoryService.searchProviderConfigs$ = of(mockConfigs);

      component.ngOnInit();

      component.providerConfigs$.subscribe((configs) => {
        expect(configs).toBeDefined();
        expect(configs.length).toBe(1);
        expect(configs[0].providerName).toBe('test');
      });
    });
  });

  describe('onTakeoffClicked', () => {
    it('should call assemblySelectedForTakeoff on the assembly facade and set isTakeoffPanelVisible on true', () => {
      const assemblyFacade = TestBed.inject(AssemblyFacade);
      jest.spyOn(assemblyFacade, 'assemblySelectedForTakeoff').mockImplementation();

      component.onTakeoffClicked(<any>{ providerKey: 'key_test', item: { id: '123456', name: 'test_name' } });

      expect(assemblyFacade.assemblySelectedForTakeoff).toHaveBeenCalledWith(
        'key_test',
        '123456',
        'test_name',
        AssemblyCategory.Specialized
      );
      expect(component.isTakeoffPanelVisible).toBeTruthy();
    });
  });

  describe('constructor', () => {
    it('should set isTakeoffPanelVisible to false when takeoffFinished$ emits', () => {
      const takeoffFinishedSubject = new Subject<void>();
      coreTakeoffFacade.takeoffFinished$ = takeoffFinishedSubject.asObservable();

      fixture = TestBed.createComponent(SpecializedTakeoffSearchComponent);
      component = fixture.componentInstance;

      component.isTakeoffPanelVisible = true;

      takeoffFinishedSubject.next();
      expect(component.isTakeoffPanelVisible).toBeFalsy();
    });
  });
});
