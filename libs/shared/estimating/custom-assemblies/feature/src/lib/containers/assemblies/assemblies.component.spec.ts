import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { ApplicationSettings, DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import {
  RegionsIndustriesHelper,
  RegionsIndustriesHelperConfig,
  RegionsIndustriesConfig,
  RegionIndustries,
} from '@hcworkspace/shared/estimating/utilities/regions-industries';
import { AssemblyFolder, SplitterConfig } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { AssembliesComponent } from './assemblies.component';
import { cold, getTestScheduler } from 'jasmine-marbles';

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
    assembliesFacade.selectedRootFolderId$ = new Subject<string>();
    const config: RegionsIndustriesHelperConfig = {
      regionsIndustriesConfig: <RegionsIndustriesConfig>{
        regionsIndustries: [],
      },
    };

    const regionsIndustriesHelperMock = {
      getOrderedSelectedSupportedIndustries() {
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
        { provide: RegionsIndustriesHelperConfig, useValue: () => config },
        { provide: RegionsIndustriesHelper, useFactory: () => MockService(RegionsIndustriesHelper, regionsIndustriesHelperMock) },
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
    const regionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);
    const spyRegionsIndustriesHelper = spyOn(regionsIndustriesHelper, 'getOrderedSelectedSupportedIndustries').and.returnValue(
      expectedIndustries
    );
    const regionsIndustriesHelperConfig = TestBed.inject(RegionsIndustriesHelperConfig);
    regionsIndustriesHelperConfig.regionsIndustriesConfig = {
      regionsIndustries: [] as RegionIndustries[],
    };
    stateService.applicationSettings$ = of({} as ApplicationSettings);

    initComponent();

    expect(component.availableIndustries).toEqual(expectedIndustries);
    expect(spyRegionsIndustriesHelper).toHaveBeenCalled();
  });

  describe('ngOnInit', () => {
    it('should not update the selectedRootFolderId if the industry previously selected is still available in the industries selected by the user', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const availableIndustries = [
        DiscriminatorIndustry.Electrical,
        DiscriminatorIndustry.Mechanical,
      ] as DiscriminatorIndustry[];
      const regionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);
      spyOn(regionsIndustriesHelper, 'getOrderedSelectedSupportedIndustries').and.returnValue(availableIndustries);
      const regionsIndustriesHelperConfig = TestBed.inject(RegionsIndustriesHelperConfig);
      regionsIndustriesHelperConfig.regionsIndustriesConfig = {
        regionsIndustries: [] as RegionIndustries[],
      };
      stateService.applicationSettings$ = of({} as ApplicationSettings);

      const rootFolders = [
        { id: '1', folderName: 'Electrical' },
        { id: '2', folderName: 'Mechanical' },
        { id: '3', folderName: 'HVAC' },
      ] as AssemblyFolder[];

      assembliesFacade.rootFolders$ = cold('-a|', { a: rootFolders });
      assembliesFacade.selectedRootFolderId$ = cold('--a', { a: '2' });

      initComponent();
      // flush the observable
      getTestScheduler().flush();
      fixture.detectChanges();

      expect(assembliesFacade.setRootFolderId).not.toHaveBeenCalled();
    });

    it('should  update the selectedRootFolderId with the first preferred industry if the industry previously selected is not available anymore in the industries selected by the user', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const availableIndustries = [DiscriminatorIndustry.Electrical] as DiscriminatorIndustry[];
      const regionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);
      spyOn(regionsIndustriesHelper, 'getOrderedSelectedSupportedIndustries').and.returnValue(availableIndustries);
      const regionsIndustriesHelperConfig = TestBed.inject(RegionsIndustriesHelperConfig);
      regionsIndustriesHelperConfig.regionsIndustriesConfig = {
        regionsIndustries: [] as RegionIndustries[],
      };
      stateService.applicationSettings$ = of({} as ApplicationSettings);

      const rootFolders = [
        { id: '1', folderName: 'Electrical' },
        { id: '2', folderName: 'Mechanical' },
        { id: '3', folderName: 'HVAC' },
      ] as AssemblyFolder[];

      assembliesFacade.rootFolders$ = cold('-a|', { a: rootFolders });
      assembliesFacade.selectedRootFolderId$ = cold('--a', { a: '2' });

      initComponent();
      // flush the observable
      getTestScheduler().flush();
      fixture.detectChanges();

      expect(assembliesFacade.setRootFolderId).toHaveBeenCalledWith('1');
    });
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
