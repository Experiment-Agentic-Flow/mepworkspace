import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { ApplicationSettings, DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { AssembliesHelper } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import {
  AssemblyFolder,
  RegionIndustries,
  RegionsIndustriesConfig,
  SplitterConfig,
} from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { AssembliesFeatureConfig } from '../../config/assemblies-feature.config';
import { AssembliesComponent } from './assemblies.component';

describe('AssembliesComponent', () => {
  let component: AssembliesComponent;
  let fixture: ComponentFixture<AssembliesComponent>;
  let stateService: StateService;
  let assembliesFacade: AssembliesFacade;

  beforeEach(() => {
    stateService = MockService(StateService, {
      applicationSettings$: EMPTY,
    });

    const defaultAssembliesConfig: SplitterConfig = {
      name: 'Assemblies',
      columns: [
        {
          size: 25,
          minSize: 25,
          rows: [],
        },
        {
          size: 75,
          minSize: 25,
          rows: [],
        },
      ],
    };

    assembliesFacade = MockService(AssembliesFacade);
    spyOnAllFunctions(assembliesFacade);
    assembliesFacade.rootFolders$ = new Subject<AssemblyFolder[]>();
    assembliesFacade.splitterConfigurationForAssemblies$ = of(defaultAssembliesConfig);
    const config: AssembliesFeatureConfig = {
      regionsIndustriesConfig: <RegionsIndustriesConfig>{
        regionsIndustries: [],
      },
    };

    const assembliesHelperMock = {
      getOrderedRegionIndustries() {
        return [];
      },
    };

    TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      declarations: [AssembliesComponent],
      providers: [
        {
          provide: StateService,
          useValue: stateService,
        },
        { provide: AssembliesFeatureConfig, useValue: () => config },
        { provide: AssembliesHelper, useFactory: () => MockService(AssembliesHelper, assembliesHelperMock) },
        {
          provide: AssembliesFacade,
          useValue: assembliesFacade,
        },
      ],
    }).compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(AssembliesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();

    expect(component).toBeTruthy();
  });

  it('should have assembliesDragAndDropGroup set', () => {
    initComponent();

    expect(component.assembliesDragAndDropGroup).toEqual('AssembliesDragAndDropGroup');
  });

  it('should set selectedIndustries', () => {
    const expectedIndustries = [
      DiscriminatorIndustry.Electrical,
      DiscriminatorIndustry.Mechanical,
    ] as DiscriminatorIndustry[];
    const assembliesHelper = TestBed.inject(AssembliesHelper);
    const spyAssembliesHelper = spyOn(assembliesHelper, 'getOrderedRegionIndustries').and.returnValue(
      expectedIndustries
    );
    const assembliesFeatureConfig = TestBed.inject(AssembliesFeatureConfig);
    assembliesFeatureConfig.regionsIndustriesConfig = {
      regionsIndustries: [] as RegionIndustries[],
    };
    stateService.applicationSettings$ = of({} as ApplicationSettings);

    initComponent();

    expect(component.selectedIndustries).toEqual(expectedIndustries);
    expect(spyAssembliesHelper).toHaveBeenCalled();
  });

  describe('onDragEnd', () => {
    it('should call save splitter configuration from assemblies facade', () => {
      const e = {
        gutterNum: 1,
        sizes: [66, 33],
      };
      const expected: SplitterConfig = {
        name: 'Assemblies',
        columns: [
          {
            size: 66,
            minSize: 25,
            rows: [],
          },
          {
            size: 33,
            minSize: 25,
            rows: [],
          },
        ],
      };

      initComponent();
      component.onDragEnd(e);

      expect(assembliesFacade.saveSplitterConfiguration).toHaveBeenCalledWith(expected);
    });
  });
});
