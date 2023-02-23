import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { AssemblyFolder } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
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
    assembliesFacade = MockService(AssembliesFacade);
    spyOnAllFunctions(assembliesFacade);
    assembliesFacade.rootFolders$ = new Subject<AssemblyFolder[]>();

    TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      declarations: [AssembliesComponent],
      providers: [
        {
          provide: StateService,
          useValue: stateService,
        },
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

  it('should set component rootFolders values when rootFolders$ emit', () => {
    const mockFolders = [
      { id: '1', folderName: 'electrical', path: 'customer/assemblies' },
      { id: '2', folderName: 'mechanical', path: 'customer/assemblies' },
      { id: '3', folderName: 'hvac', path: 'customer/assemblies' },
    ] as AssemblyFolder[];
    initComponent();
    component.rootFolders = [];
    (assembliesFacade.rootFolders$ as Subject<AssemblyFolder[]>).next(mockFolders);

    expect(component.rootFolders).toEqual(mockFolders);
  });

  describe('shouldShowTab', () => {
    it('should return true for Electrical when applicationSettings$.selectedIndustries contains it', () => {
      stateService.applicationSettings$ = of({
        selectedIndustries: [DiscriminatorIndustry.Electrical],
      } as any);

      initComponent();

      const result = component.shouldShowTab(DiscriminatorIndustry.Electrical);
      expect(result).toBeTrue();
    });

    it('should return false for Electrical when applicationSettings$.selectedIndustries does not contai it', () => {
      stateService.applicationSettings$ = of({
        selectedIndustries: [DiscriminatorIndustry.Mechanical],
      } as any);

      initComponent();

      const result = component.shouldShowTab(DiscriminatorIndustry.Electrical);
      expect(result).toBeFalse();
    });
  });

  describe('discriminatorIndustries', () => {
    it('should return a list with DiscriminatorIndustry items ', () => {
      initComponent();

      expect(component.discriminatorIndustries).toEqual(DiscriminatorIndustry);
    });
  });

  describe('onIndustryChanged', () => {
    [
      { id: '1', folderName: 'electrical', industry: DiscriminatorIndustry.Electrical },
      { id: '2', folderName: 'mechanical', industry: DiscriminatorIndustry.Mechanical },
      { id: '3', folderName: 'hvac', industry: DiscriminatorIndustry.HVAC },
    ].forEach((testData) => {
      it('should call selectedRootFolderChanged with correct rootFolderId for received industry', () => {
        const mockFolders = [
          { id: '1', folderName: 'electrical', path: 'customer/assemblies' },
          { id: '2', folderName: 'Mechanical', path: 'customer/assemblies' },
          { id: '3', folderName: 'HVAC', path: 'customer/assemblies' },
        ] as AssemblyFolder[];
        initComponent();
        component.rootFolders = mockFolders;
        component.onIndustryChanged(testData.industry);

        expect(assembliesFacade.selectedRootFolderChanged).toHaveBeenCalledWith(testData.id);
      });
    });
  });
});
