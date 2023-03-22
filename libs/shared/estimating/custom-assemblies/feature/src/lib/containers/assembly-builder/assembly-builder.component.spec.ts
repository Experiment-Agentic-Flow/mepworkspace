import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, fakeAsync, flush, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AssembliesFacade, AssetManagerService } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import {
  Assembly,
  AssemblyFolder,
  AssemblyItem,
  SplitterConfig,
  TopazItem,
} from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { SpinnerDirective } from '@hcworkspace/shared/legacy/ui';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import {
  defaultDialogOptions,
  MEPDialogOptions,
  MepDialogService,
} from '@hcworkspace/shared/user-interface/mep-dialog';
import { MepBreadcrumbComponent } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { Web3DViewer } from '@technology/web3d';
import { Item } from '@trimble-creator/assembly';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, Observable, of, Subject } from 'rxjs';

import { StateService } from '../../application-services/state.service';
import { AssemblyContentSearchComponent } from '../../components/assembly-content-search/assembly-content-search.component';
import { AssemblyDetailsComponent } from '../../components/assembly-details/assembly-details.component';
import { AssemblyBuilderComponent } from './assembly-builder.component';

describe('AssemblyBuilderComponent', () => {
  let component: AssemblyBuilderComponent;
  let fixture: ComponentFixture<AssemblyBuilderComponent>;
  let assembliesFacade: AssembliesFacade;
  let assetManagerService: AssetManagerService;
  let stateService: StateService;
  let mepDialogService: MepDialogService;

  const router: Router = <any>{
    navigate() {},
  };

  beforeEach(async () => {
    const defaultAssemblyBuilderConfig: SplitterConfig = {
      name: 'AssemblyBuilder',
      columns: [
        {
          size: 25,
          minSize: 25,
          rows: [],
        },
        {
          size: 75,
          minSize: 25,
          rows: [
            {
              size: 50,
              minSize: 25,
            },
            { size: 50, minSize: 25 },
          ],
        },
      ],
    };

    assembliesFacade = MockService(AssembliesFacade);
    spyOnAllFunctions(assembliesFacade);
    assembliesFacade.assemblyItems$ = of([]);
    assembliesFacade.isSpinnerVisible$ = of();
    assembliesFacade.selectedAssembly$ = of({ id: '', path: '' } as Assembly);
    assembliesFacade.selectedFolder$ = of({ id: '', path: '' } as AssemblyFolder);
    assembliesFacade.rootFolders$ = of([]);
    assembliesFacade.selectedRootFolderId$ = of();
    assembliesFacade.topazItems$ = new Subject<TopazItem[]>();
    assembliesFacade.splitterConfigurationForAssemblyBuilder$ = of(defaultAssemblyBuilderConfig);

    stateService = MockService(StateService, {
      selectedCustomerId$: EMPTY,
      access3DViewer$: EMPTY,
    });

    assetManagerService = MockService(AssetManagerService);
    spyOnAllFunctions(assetManagerService);
    assetManagerService.updatedItems$ = of([]);
    assetManagerService.assemblyIsSaved$ = EMPTY;

    mepDialogService = MockService(MepDialogService, {
      customDialog: () => ({ afterClosed$: EMPTY }),
    });

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, DevextremeTestDoublesModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      declarations: [
        AssemblyBuilderComponent,
        MockComponent(MepBreadcrumbComponent),
        MockComponent(AssemblyDetailsComponent),
        MockComponent(AssemblyContentSearchComponent),
        MockDirective(SpinnerDirective),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: AssetManagerService, useValue: assetManagerService },
        { provide: AssembliesFacade, useValue: assembliesFacade },
        { provide: StateService, useFactory: () => stateService },
        { provide: Router, useFactory: () => router },
        { provide: MepDialogService, useValue: mepDialogService },
      ],
    }).compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(AssemblyBuilderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();

    expect(component).toBeTruthy();
  });

  [
    { expected: true, assemblyName: 'test', onValidateAssembly: true },
    { expected: false, assemblyName: '', onValidateAssembly: true },
    { expected: false, assemblyName: 'test', onValidateAssembly: false },
    { expected: false, assemblyName: '', onValidateAssembly: false },
  ].forEach((testCase) =>
    it('should set isAssemblyValid when onValidateAssembly is triggered', () => {
      initComponent();
      component.assemblyName = testCase.assemblyName;
      const assemblyItems = [
        {
          base: 'Count',
          quantity: 2,
          id: '1',
          topazId: '23',
        } as AssemblyItem,
      ];
      component.assemblyItems = assemblyItems;
      component.onValidateAssembly(testCase.onValidateAssembly);

      expect(component.isAssemblyValid).toEqual(testCase.expected);
    })
  );

  describe('add3dViewer', () => {
    it('should call appendChild', () => {
      initComponent();

      component.viewerParent = {
        nativeElement: {
          appendChild(obj) {},
        } as any,
      } as any;

      component.viewer = new Web3DViewer();

      let viewerParentSpy = spyOn(component.viewerParent.nativeElement, 'appendChild');

      component.add3dViewer();

      expect(viewerParentSpy).toHaveBeenCalled();
    });
  });

  describe('ngOnInit', () => {
    it('selectedCustomerId$ subscription', () => {
      stateService.selectedCustomerId$ = of('12345');

      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const expectedAssemblyFolder = { id: '123456', path: 'assemblies/Sewerage_0/Pipe_0' } as AssemblyFolder;
      assembliesFacade.selectedFolder$ = of(expectedAssemblyFolder);

      initComponent();
      spyOn(component, 'setupBreadCrumb');

      expect(component.currentCustomerId).toEqual('12345');
    });

    it('selectedFolder$ subscription', () => {
      stateService.selectedCustomerId$ = of('12345');

      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const expectedAssemblyFolder = { id: '123456', path: 'assemblies/Sewerage_0/Pipe_0' } as AssemblyFolder;
      assembliesFacade.selectedFolder$ = of(expectedAssemblyFolder);
      assembliesFacade.selectedRootFolderId$ = of('rootId');
      assembliesFacade.rootFolders$ = of([]);

      initComponent();
      spyOn(component, 'setupBreadCrumb');

      expect(component.selectedFolderPath).toEqual(expectedAssemblyFolder.path);
    });

    it('should set breadCrumbs to null when selectedFolderPath is null', () => {
      assembliesFacade.selectedFolder$ = of(null);

      initComponent();
      component.selectedFolderPath = null;

      expect(component.breadCrumbs).toBeNull();
    });

    it('setupBreadCrumb() should set up the folder breadcrumb for current selectedFolderPath', () => {
      stateService.selectedCustomerId$ = of('1589441609285550');

      const selectedFolder = {
        id: '123456',
        path: '175d6060bd9f4a60ae51f00baa1c7537:/1589441609285550/assemblies/Electrical/Sewerage_0/Wire_0',
        parentId: '1',
      } as AssemblyFolder;
      const rootFolders = [
        {
          id: '1',
          path: '175d6060bd9f4a60ae51f00baa1c7537:/1589441609285550/assemblies/Electrical',
          folderName: 'Electrical',
        },
        {
          id: '2',
          path: '175d6060bd9f4a60ae51f00baa1c7537:/1589441609285550/assemblies/Electrical/Mechanical',
          parentId: 'Mechanical',
        },
      ] as AssemblyFolder[];
      assembliesFacade.selectedFolder$ = of(selectedFolder);
      assembliesFacade.selectedRootFolderId$ = of('1');
      assembliesFacade.rootFolders$ = of(rootFolders);

      initComponent();

      expect(component.assembliesHiddenIndustryFolder).toBe('Electrical');
      expect(component.breadCrumbs[0].name).toBe('Sewerage_0');
      expect(component.breadCrumbs[1].name).toBe('Wire_0');
      expect(component.breadCrumbs.length).toEqual(2);
    });

    it('should initiate viewer', () => {
      initComponent();

      expect(component.viewer).not.toBeNull();
    });

    it('should make isAssemblyValid true when assembly has items and name', () => {
      const expectedSelectedAssembly = {
        id: '123456',
        path: 'assemblies/Sewerage_0/Pipe_0',
        assetName: 'name',
      } as Assembly;
      const assemblyItems = [
        {
          base: 'Count',
          quantity: 2,
          id: '1',
        } as AssemblyItem,
      ];
      assembliesFacade.selectedAssembly$ = of(expectedSelectedAssembly);
      assembliesFacade.assemblyItems$ = of(assemblyItems);

      initComponent();

      expect(component.isAssemblyValid).toBeTruthy();
    });

    it('should set assemblyName if an assembly is selected', () => {
      const expectedSelectedAssembly = {
        id: '123456',
        path: 'assemblies/Sewerage_0/Pipe_0',
        assetName: 'name',
      } as Assembly;
      const assemblyItems = [
        {
          base: 'Count',
          quantity: 2,
          id: '1',
        } as AssemblyItem,
      ];
      assembliesFacade.selectedAssembly$ = of(expectedSelectedAssembly);
      assembliesFacade.assemblyItems$ = of(assemblyItems);

      initComponent();

      expect(component.assemblyName).toEqual(expectedSelectedAssembly.assetName);
    });

    [null, undefined].forEach((name) => {
      it(`should set assemblyName from selectedAssembly if assemblyName is ${JSON.stringify(name)}`, () => {
        const expectedSelectedAssembly = {
          id: '123456',
          path: 'assemblies/Sewerage_0/Pipe_0',
          assetName: 'assetName',
        } as Assembly;

        const assemblyItems = [
          {
            base: 'Count',
            quantity: 2,
            id: '1',
          } as AssemblyItem,
        ];
        assembliesFacade.selectedAssembly$ = of(expectedSelectedAssembly);
        assembliesFacade.assemblyItems$ = of(assemblyItems);

        fixture = TestBed.createComponent(AssemblyBuilderComponent);
        component = fixture.componentInstance;
        const assemblyName = name;
        component.assemblyName = assemblyName;
        fixture.detectChanges();
        expect(component.assemblyName).toEqual(expectedSelectedAssembly.assetName);
      });
    });

    it(`should keep assemblyName when the assemblyName is not null or undefined`, () => {
      const expectedSelectedAssembly = {
        id: '123456',
        path: 'assemblies/Sewerage_0/Pipe_0',
        assetName: 'assetName',
      } as Assembly;

      const assemblyItems = [
        {
          base: 'Count',
          quantity: 2,
          id: '1',
        } as AssemblyItem,
      ];
      assembliesFacade.selectedAssembly$ = of(expectedSelectedAssembly);
      assembliesFacade.assemblyItems$ = of(assemblyItems);

      fixture = TestBed.createComponent(AssemblyBuilderComponent);
      component = fixture.componentInstance;
      const assemblyName = 'assemblyNameTest';
      component.assemblyName = assemblyName;
      fixture.detectChanges();
      expect(component.assemblyName).toEqual(assemblyName);
    });

    it('should not set assemblyName if no assembly is selected', () => {
      assembliesFacade.selectedAssembly$ = of(null);

      initComponent();

      expect(component.assemblyName).toEqual(undefined);
    });

    it('should subscribe to item update', () => {
      const item: Item = {
        id: '1',
        assemblyItemData: {
          sourceId: '2',
          description: 'itemDescription',
          base: 'Count',
          size: '2',
          measureType: 'Count',
          quantity: 1,
        },
      };

      const topazItems = [
        {
          id: '55',
        },
      ] as TopazItem[];

      assetManagerService.updatedItems$ = new Subject<Item[]>();

      initComponent();

      (assembliesFacade.topazItems$ as Subject<TopazItem[]>).next(topazItems);
      (assetManagerService.updatedItems$ as Subject<Item[]>).next([item]);

      expect(assembliesFacade.searchForTopazItems).toHaveBeenCalledWith(['2']);
    });

    it('should have 3DViewer when have access to it', () => {
      stateService.access3DViewer$ = of(true);

      initComponent();
      expect(component.viewerParent).toBeTruthy();
    });

    it('should NOT have 3DViewer when NOT have access to it', () => {
      stateService.access3DViewer$ = of(false);

      initComponent();
      expect(component.viewerParent).toBeFalsy();
    });
  });

  describe('ngOnDestroy', () => {
    it('should call clearInMemoryDatabase', () => {
      initComponent();

      component.ngOnDestroy();

      expect(assembliesFacade.clearInMemoryDatabase).toHaveBeenCalled();
    });
  });

  describe('onChangeAssemblyName', () => {
    let assemblyItems: AssemblyItem[];
    beforeEach(() => {
      assemblyItems = [
        {
          base: 'Count',
          quantity: 2,
          id: '1',
          topazId: '23',
        } as AssemblyItem,
      ];
      initComponent();
      component.assemblyItems = assemblyItems;
    });

    it('should set isAssemblyValid on true if name is valid', () => {
      const assemblyName = 'name';

      component.onChangeAssemblyName(assemblyName);

      expect(component.isAssemblyValid).toBeTruthy();
      expect(component.assemblyName).toEqual(assemblyName);
    });

    [null, undefined, '', '  '].forEach((name) => {
      it(`should set isAssemblyValid on false if name is ${JSON.stringify(name)}`, () => {
        const assemblyName = name;

        component.onChangeAssemblyName(assemblyName);

        expect(component.isAssemblyValid).toBeFalsy();
        expect(component.assemblyName).toEqual(assemblyName);
      });
    });
  });

  describe('onSaveAssembly', () => {
    it('should call  saveAssembly on assembliesFacade when assembly is saved', () => {
      const fixture = TestBed.createComponent(AssemblyBuilderComponent);
      const component = fixture.componentInstance;

      component.onSaveAssembly();

      expect(assembliesFacade.saveAssembly).toHaveBeenCalled();
    });
  });

  describe('onCloseAssembly', () => {
    it('should navigate to assemblies', () => {
      initComponent();

      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');

      component.onCloseAssembly();

      expect(routerSpy).toHaveBeenCalledWith(['assemblies']);
    });
  });

  it('should set isSpinnerVisible from assembliesFacade.isSpinnerVisible$', () => {
    initComponent();
    component.isSpinnerVisible$ = of(false);
    assembliesFacade.isSpinnerVisible$ = of(true);
    component.ngOnInit();

    const result = [];
    component.isSpinnerVisible$.subscribe((isSpinnerVisible) => {
      result.push(isSpinnerVisible);
    });
    expect(result[0]).toEqual(true);
  });

  describe('canDeactivate', () => {
    it('should deactivate if the component was just created', () => {
      initComponent();

      const canDeactivate = component.canDeactivate();

      expect(canDeactivate).toBeTrue();
    });

    it('should not create another dialog if one already exists', fakeAsync((done) => {
      assetManagerService.assemblyIsSaved$ = of(false);
      const dialogSpy = spyOn(mepDialogService, 'customDialog');
      initComponent();

      component.leaveDialog = {
        afterClosed$: of(false),
      };
      fixture.detectChanges();

      const result$ = component.canDeactivate() as Observable<boolean>;
      flush();

      expect(dialogSpy).not.toHaveBeenCalled();
      expect(component.leaveDialog).toBeNull();
      result$.subscribe((result) => {
        expect(result).toBeFalse();
        done();
      });
    }));

    it('should NOT deactivate when assembly is NOT saved and NO confirmation', fakeAsync((done) => {
      assetManagerService.assemblyIsSaved$ = of(false);
      const dialogSpy = spyOn(mepDialogService, 'customDialog').and.returnValue({
        afterClosed$: of(false),
      });
      initComponent();

      const result$ = component.canDeactivate() as Observable<boolean>;
      flush();

      expect(dialogSpy).toHaveBeenCalledOnceWith({
        title: 'en.assemblies.assembliesBuilder.closeDialogTitle',
        message: 'en.assemblies.assembliesBuilder.closeDialogMessage',
        primaryButtonText: 'en.assemblies.assembliesBuilder.closeDialogLeaveButton',
        secondaryButtonText: 'en.assemblies.assembliesBuilder.closeDialogStayButton',
        isCloseDisabled: defaultDialogOptions.isCloseDisabled,
        dialogHeight: defaultDialogOptions.dialogHeight,
        dialogMinHeight: defaultDialogOptions.dialogMinHeight,
        dialogWidth: defaultDialogOptions.dialogWidth,
        closeButtonTooltipText: 'en.assemblies.assembliesBuilder.closeDialogTooltipText'
      } as MEPDialogOptions);
      result$.subscribe((result) => {
        expect(result).toBeFalse();
        done();
      });
      expect(component.leaveDialog).toBeNull();
    }));

    it('should deactivate when assembly is NOT saved and action is confirmed', fakeAsync((done) => {
      assetManagerService.assemblyIsSaved$ = of(false);
      const dialogSpy = spyOn(mepDialogService, 'customDialog').and.returnValue({
        afterClosed$: of(true),
      });
      initComponent();

      const result$ = component.canDeactivate() as Observable<boolean>;
      flush();

      expect(dialogSpy).toHaveBeenCalledOnceWith({
        title: 'en.assemblies.assembliesBuilder.closeDialogTitle',
        message: 'en.assemblies.assembliesBuilder.closeDialogMessage',
        primaryButtonText: 'en.assemblies.assembliesBuilder.closeDialogLeaveButton',
        secondaryButtonText: 'en.assemblies.assembliesBuilder.closeDialogStayButton',
        isCloseDisabled: defaultDialogOptions.isCloseDisabled,
        dialogHeight: defaultDialogOptions.dialogHeight,
        dialogMinHeight: defaultDialogOptions.dialogMinHeight,
        dialogWidth: defaultDialogOptions.dialogWidth,
        closeButtonTooltipText: 'en.assemblies.assembliesBuilder.closeDialogTooltipText'
      } as MEPDialogOptions);
      result$.subscribe((result) => {
        expect(result).toBeTrue();
        done();
      });
      expect(component.leaveDialog).toBeNull();
    }));

    it('should deactivate when assembly is saved', () => {
      assetManagerService.assemblyIsSaved$ = of(true);

      initComponent();

      const canDeactivate = component.canDeactivate();
      expect(canDeactivate).toBeTrue();
    });

    it('should NOT deactivate when assembly is saved but the name was changed', fakeAsync((done) => {
      assetManagerService.assemblyIsSaved$ = of(true);

      initComponent();
      component.onChangeAssemblyName('name');

      const result$ = component.canDeactivate() as Observable<boolean>;

      result$.subscribe((result) => {
        expect(result).toBeFalse();
        done();
      });
    }));
  });

  describe('onDragEnd', () => {
    it('should call save splitter configuration from assemblies facade when COLUMN size was changed', () => {
      const e = {
        gutterNum: 1,
        sizes: [66, 33],
      };
      const expected: SplitterConfig = {
        name: 'AssemblyBuilder',
        columns: [
          {
            size: 66,
            minSize: 25,
            rows: [],
          },
          {
            size: 33,
            minSize: 25,
            rows: [
              {
                size: 50,
                minSize: 25,
              },
              { size: 50, minSize: 25 },
            ],
          },
        ],
      };

      initComponent();
      component.onDragEnd(-1, e);

      expect(assembliesFacade.saveSplitterConfiguration).toHaveBeenCalledWith(expected);
    });

    it('should call save splitter configuration from assemblies facade when ROW size was changed', () => {
      const e = {
        gutterNum: 1,
        sizes: [66, 33],
      };
      const expected: SplitterConfig = {
        name: 'AssemblyBuilder',
        columns: [
          {
            size: 25,
            minSize: 25,
            rows: [],
          },
          {
            size: 75,
            minSize: 25,
            rows: [
              {
                size: 66,
                minSize: 25,
              },
              { size: 33, minSize: 25 },
            ],
          },
        ],
      };

      initComponent();
      component.onDragEnd(1, e);

      expect(assembliesFacade.saveSplitterConfiguration).toHaveBeenCalledWith(expected);
    });

  });
});
