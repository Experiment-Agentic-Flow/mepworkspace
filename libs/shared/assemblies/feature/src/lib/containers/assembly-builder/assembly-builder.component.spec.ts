import { TestBed } from '@angular/core/testing';
import { AssembliesFacade, AssembliesService, AssetManagerConfig } from '@hcworkspace/shared/assemblies/data-access';
import { Assembly, AssemblyFolder } from '@hcworkspace/shared/assemblies/model';
import { MepBreadcrumbComponent } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { IAssetManager } from '@trimble-creator/creator-craft-table/lib/manager/IAssetManager';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';

import { AssemblyBuilderComponent } from './assembly-builder.component';

describe('AssemblyBuilderComponent', () => {
  beforeEach(() => {
    const assembliesFacadeStub = {
      selectedFolder$: of({ id: "", path: "" } as AssemblyFolder),
      selectedAssembly$: of({ id: "", path: "" } as Assembly),
      assemblyItems$: of([])
    } as AssembliesFacade;

    const stateServiceStub = {
      selectedCustomerId$: of("")
    } as StateService;

    const assetManager: IAssetManager = {
      addItem() {
        return '';
      },
      getAssembly() { },
      getItems() {
        return [];
      },
      updateAssemblyName() { },
      updateItem() { },
      getItem() {
        return null;
      },
      deleteItem() { },
      clearInMemoryDatabase() { },
      createAssembly() {
        return of(true);
      },
      getViewer() {
        return '<div>viewer<div/>';
      },
      fitGridToView() {

      },
      initWeb3d() {
        return null;
      },
      init() { }
    } as any;

    TestBed.configureTestingModule({
      declarations: [AssemblyBuilderComponent, MockComponent(MepBreadcrumbComponent)],
      providers: [
        { provide: AssembliesFacade, useFactory: () => assembliesFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: AssembliesService, useFactory: () => MockService(AssembliesService) },
        { provide: AssetManagerConfig, useFactory: () => assetManager },
      ]
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(AssemblyBuilderComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should emit a validateAssembly event if details in the assembly grid have changed', () => {
    const fixture = TestBed.createComponent(AssemblyBuilderComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.onValidateAssembly(true);

    expect(component.isAssemblyValid).toBeTruthy();
  });

  it('ngOnInit selectedCustomerId$ subscription', () => {
    const stateService = TestBed.inject(StateService);
    stateService.selectedCustomerId$ = of("12345");

    const assembliesFacade = TestBed.inject(AssembliesFacade);
    const expectedAssemblyFolder = { id: '123456', path: 'assemblies/Sewerage_0/Pipe_0' } as AssemblyFolder;
    assembliesFacade.selectedFolder$ = of(expectedAssemblyFolder);

    const fixture = TestBed.createComponent(AssemblyBuilderComponent);
    const component = fixture.componentInstance;
    spyOn(component, 'setupBreadCrumb');

    component.ngOnInit();

    expect(component.currentCustomerId).toEqual("12345");

  });

  it('ngOnInit selectedFolder$ subscription', () => {
    const stateService = TestBed.inject(StateService);
    stateService.selectedCustomerId$ = of("12345");

    const assembliesFacade = TestBed.inject(AssembliesFacade);
    const expectedAssemblyFolder = { id: '123456', path: 'assemblies/Sewerage_0/Pipe_0' } as AssemblyFolder;
    assembliesFacade.selectedFolder$ = of(expectedAssemblyFolder);

    const fixture = TestBed.createComponent(AssemblyBuilderComponent);
    const component = fixture.componentInstance;
    spyOn(component, 'setupBreadCrumb');

    component.ngOnInit();

    expect(component.selectedFolderPath).toEqual(expectedAssemblyFolder.path);
  });

  it('ngOnInit should set breadCrumbs to null when selectedFolderPath is null', () => {
    const assembliesFacade = TestBed.inject(AssembliesFacade);
    assembliesFacade.selectedFolder$ = of(null);

    const fixture = TestBed.createComponent(AssemblyBuilderComponent);
    const component = fixture.componentInstance;
    component.selectedFolderPath = null;

    component.ngOnInit();

    expect(component.breadCrumbs).toBeNull();
  });

  it('ngOnInit setupBreadCrumb() should set up the folder breadcrumb for current selectedFolderPath', () => {
    const assembliesFacade = TestBed.inject(AssembliesFacade);
    const stateService = TestBed.inject(StateService);
    stateService.selectedCustomerId$ = of("1589441609285550");

    const expectedAssemblyFolder = { id: '123456', path: '175d6060bd9f4a60ae51f00baa1c7537:/1589441609285550/assemblies/Sewerage_0/Pipe_0' } as AssemblyFolder;
    assembliesFacade.selectedFolder$ = of(expectedAssemblyFolder);

    const fixture = TestBed.createComponent(AssemblyBuilderComponent);
    const component = fixture.componentInstance;

    component.ngOnInit();

    expect(component.breadCrumbs.length).toEqual(2);
  });

  it('ngOnInit setupBreadCrumb() empty filtered out folder', () => {
    const assembliesFacade = TestBed.inject(AssembliesFacade);
    const stateService = TestBed.inject(StateService);
    stateService.selectedCustomerId$ = of("1589441609285550");

    const expectedAssemblyFolder = { id: '123456', path: '175d6060bd9f4a60ae51f00baa1c7537:/1589441609285550/assemblies' } as AssemblyFolder;
    assembliesFacade.selectedFolder$ = of(expectedAssemblyFolder);

    const fixture = TestBed.createComponent(AssemblyBuilderComponent);
    const component = fixture.componentInstance;

    component.ngOnInit();

    expect(component.breadCrumbs.length).toEqual(1);
    expect(component.breadCrumbs[0].name).toEqual("");
  });
});
