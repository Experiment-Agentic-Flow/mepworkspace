import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { ApplicationSettings, DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { RegionsIndustriesHelper } from '@hcworkspace/shared/estimating/utilities/regions-industries';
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
    assembliesFacade.rootFolders$ = new Subject<AssemblyFolder[]>();
    assembliesFacade.splitterConfigurationForAssemblies$ = of(defaultAssembliesConfig);
    assembliesFacade.selectedRootFolderId$ = new Subject<string>();

    const regionsIndustriesHelperMock = {
      getOrderedSelectedSupportedIndustries() {
        return [];
      },
    };

    TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [AssembliesComponent],
      providers: [
        {
          provide: StateService,
          useValue: stateService,
        },
        { provide: RegionsIndustriesHelper, useFactory: () => MockService(RegionsIndustriesHelper, regionsIndustriesHelperMock) },
        {
          provide: AssembliesFacade,
          useValue: assembliesFacade,
        },
      ],
    }).compileComponents();

    TestBed.overrideComponent(AssembliesComponent, {
      set: {
        imports: [],
        schemas: [CUSTOM_ELEMENTS_SCHEMA]
      }
    });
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

  it('should set availableIndustries', () => {
    const assembliesFacade = TestBed.inject(AssembliesFacade);
        stateService.applicationSettings$ = of({} as ApplicationSettings);
        const rootFolders = [
          { id: '1', folderName: 'Electrical' },
          { id: '2', folderName: 'Mechanical' },
          { id: '3', folderName: 'HVAC' },
        ] as AssemblyFolder[];
  
        assembliesFacade.rootFolders$ = cold('-a|', { a: rootFolders });
        assembliesFacade.selectedRootFolderId$ = cold('--a', { a: null });
  
        initComponent();
  
        const availableIndustries = [
          DiscriminatorIndustry.Electrical,
          DiscriminatorIndustry.Mechanical,
        ] as DiscriminatorIndustry[];
        
        const regionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);
        jest.spyOn(regionsIndustriesHelper, 'getOrderedSelectedSupportedIndustries').mockReturnValue(
          availableIndustries);
  
        // flush the observable
        getTestScheduler().flush();
        fixture.detectChanges();
  
        expect(component.availableIndustries).toEqual(availableIndustries);
  });

  it('should set rootFolders', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
        stateService.applicationSettings$ = of({} as ApplicationSettings);
        const rootFolders = [
          { id: '1', folderName: 'Electrical' },
          { id: '2', folderName: 'Mechanical' },
          { id: '3', folderName: 'HVAC' },
        ] as AssemblyFolder[];
  
        assembliesFacade.rootFolders$ = cold('-a|', { a: rootFolders });
        assembliesFacade.selectedRootFolderId$ = cold('--a', { a: null });
  
        initComponent();
  
        const availableIndustries = [
          DiscriminatorIndustry.Electrical,
          DiscriminatorIndustry.Mechanical,
        ] as DiscriminatorIndustry[];
        
        const regionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);
        jest.spyOn(regionsIndustriesHelper, 'getOrderedSelectedSupportedIndustries').mockReturnValue(
          availableIndustries);
  
        // flush the observable
        getTestScheduler().flush();
        fixture.detectChanges();
  
        expect(component.rootFolders).toEqual(rootFolders);
  })

  it('should set selectedIndustry to the first available industry if selectedRootFolderId is not set', () => { 
    const assembliesFacade = TestBed.inject(AssembliesFacade);
      stateService.applicationSettings$ = of({} as ApplicationSettings);
      const rootFolders = [
        { id: '1', folderName: 'Electrical' },
        { id: '2', folderName: 'Mechanical' },
        { id: '3', folderName: 'HVAC' },
      ] as AssemblyFolder[];

      assembliesFacade.rootFolders$ = cold('-a|', { a: rootFolders });
      assembliesFacade.selectedRootFolderId$ = cold('--a', { a: null });

      initComponent();

      const availableIndustries = [
        DiscriminatorIndustry.Electrical,
        DiscriminatorIndustry.Mechanical,
      ] as DiscriminatorIndustry[];
      
      const regionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);
      jest.spyOn(regionsIndustriesHelper, 'getOrderedSelectedSupportedIndustries').mockReturnValue(
        availableIndustries);

      // flush the observable
      getTestScheduler().flush();
      fixture.detectChanges();

      expect(component.selectedIndustry).toEqual(DiscriminatorIndustry.Electrical);
  });

  it('should set selectedIndustry to the industry of the selectedRootFolderId if the selectedRootFolderId is available into available industries identifiers', () => { 
    const assembliesFacade = TestBed.inject(AssembliesFacade);
      stateService.applicationSettings$ = of({} as ApplicationSettings);
      const rootFolders = [
        { id: '1', folderName: 'Electrical' },
        { id: '2', folderName: 'Mechanical' },
        { id: '3', folderName: 'HVAC' },
      ] as AssemblyFolder[];

      assembliesFacade.rootFolders$ = cold('-a|', { a: rootFolders });
      assembliesFacade.selectedRootFolderId$ = cold('--a', { a: '2' });

      initComponent();

      const availableIndustries = [
        DiscriminatorIndustry.Electrical,
        DiscriminatorIndustry.Mechanical,
      ] as DiscriminatorIndustry[];
      
      const regionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);
      jest.spyOn(regionsIndustriesHelper, 'getOrderedSelectedSupportedIndustries').mockReturnValue(
        availableIndustries);

      // flush the observable
      getTestScheduler().flush();
      fixture.detectChanges();

      expect(component.selectedIndustry).toEqual(DiscriminatorIndustry.Mechanical);
  });

  it('should set selectedIndustry to the first available industry if the selectedRootFolderId is not available into available industries identifier', () => { 
    const assembliesFacade = TestBed.inject(AssembliesFacade);
      stateService.applicationSettings$ = of({} as ApplicationSettings);
      const rootFolders = [
        { id: '1', folderName: 'Electrical' },
        { id: '2', folderName: 'Mechanical' },
        { id: '3', folderName: 'HVAC' },
      ] as AssemblyFolder[];

      assembliesFacade.rootFolders$ = cold('-a|', { a: rootFolders });
      assembliesFacade.selectedRootFolderId$ = cold('--a', { a: '3' });

      initComponent();

      const availableIndustries = [
        DiscriminatorIndustry.Electrical,
        DiscriminatorIndustry.Mechanical,
      ] as DiscriminatorIndustry[];
      
      const regionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);
      jest.spyOn(regionsIndustriesHelper, 'getOrderedSelectedSupportedIndustries').mockReturnValue(
        availableIndustries);

      // flush the observable
      getTestScheduler().flush();
      fixture.detectChanges();

      expect(component.selectedIndustry).toEqual(DiscriminatorIndustry.Electrical);
  });

  it('should call assembliesFacade setRootFolderId with the id of the selected industry', () => {
    const assembliesFacade = TestBed.inject(AssembliesFacade);
      stateService.applicationSettings$ = of({} as ApplicationSettings);
      const rootFolders = [
        { id: '1', folderName: 'Electrical' },
        { id: '2', folderName: 'Mechanical' },
        { id: '3', folderName: 'HVAC' },
      ] as AssemblyFolder[];

      assembliesFacade.rootFolders$ = cold('-a|', { a: rootFolders });
      assembliesFacade.selectedRootFolderId$ = cold('--a', { a: '2' });
      jest.spyOn(assembliesFacade, 'setRootFolderId');

      initComponent();

      const availableIndustries = [
        DiscriminatorIndustry.Electrical,
        DiscriminatorIndustry.Mechanical,
      ] as DiscriminatorIndustry[];
      
      const regionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);
      jest.spyOn(regionsIndustriesHelper, 'getOrderedSelectedSupportedIndustries').mockReturnValue(
        availableIndustries);

      // flush the observable
      getTestScheduler().flush();
      fixture.detectChanges();

      expect(assembliesFacade.setRootFolderId).toHaveBeenCalledWith('2');
  });

  describe('onIndustryTabClicked', () => { 
    it('should call assembliesFacade setRootFolderId with the id of the selected industry', () => { 
    const assembliesFacade = TestBed.inject(AssembliesFacade);
      stateService.applicationSettings$ = of({} as ApplicationSettings);
      const rootFolders = [
        { id: '1', folderName: 'Electrical' },
        { id: '2', folderName: 'Mechanical' },
        { id: '3', folderName: 'HVAC' },
      ] as AssemblyFolder[];

      assembliesFacade.rootFolders$ = cold('-a|', { a: rootFolders });
      assembliesFacade.selectedRootFolderId$ = cold('--a', { a: '2' });
      jest.spyOn(assembliesFacade, 'setRootFolderId');

      initComponent();

      const availableIndustries = [
        DiscriminatorIndustry.Electrical,
        DiscriminatorIndustry.Mechanical,
      ] as DiscriminatorIndustry[];
      
      const regionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);
      jest.spyOn(regionsIndustriesHelper, 'getOrderedSelectedSupportedIndustries').mockReturnValue(
        availableIndustries);

      // flush the observable
      getTestScheduler().flush();
      fixture.detectChanges();

      const selectedIndustry = DiscriminatorIndustry.Electrical;

      component.onIndustryTabClicked(selectedIndustry);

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
      jest.spyOn(assembliesFacade, 'saveSplitterConfiguration');

      initComponent();
      component.onDragEnd(e);

      expect(assembliesFacade.saveSplitterConfiguration).toHaveBeenCalledWith(expected);
    });
  });
});
