import { HttpClientTestingModule } from '@angular/common/http/testing';
import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { AssembliesFacade, Assembly, LibraryData as LibraryDataVM } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { of, throwError } from 'rxjs';
import { Variable } from '@hcworkspace/ecui/shared/formulas/model'
import { AssembliesContainerComponent } from './assemblies-container.component';
import { RouterTestingModule } from '@angular/router/testing';
import { WbsHierarchy } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { UiCommonModule, MoreKeys, SnackbarEntryActionType, SnackbarEntryMessageType, KeyboardEventKey } from '@hcworkspace/ecui/ui-common';
import { AssemblyDto, AssemblyMember } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { Router } from '@angular/router';

describe('AssembliesContainerComponent', () => {
  let component: AssembliesContainerComponent;
  let fixture: ComponentFixture<AssembliesContainerComponent>;

  const assembly = new AssemblyDto();
  assembly.id = '1';

  const assembliesFacadeStub = <any>{
    get allAssemblies$() {
      return of(null);
    },
    get assembliesByLibraryId$() {
      return of(null);
    },
    get deletedAssemblyId$() {
      return of(null);
    },
    get createdAssembly$() {
      return of(assembly);
    },
    get createAssemblyError$() {
      return of("error");
    },
    get error$() {
      return of("error");
    },
    get deleteAssemblyError$() {
      return of("error");
    },
    get loadAssembliesError$() {
      return of("error")
    },
    loadAllAssemblies() { },
    loadAssembliesByLibraryId() { },
    deleteAssembly() { },
    clearDeletedAssembly() { },
    addAssembly() { }
  };

  const routerStub = <any>{
    navigate: jasmine.createSpy('navigate'),
    queryParams: { id: "isNotFound" }
  };

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        RouterTestingModule,
        FormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
        UiCommonModule
      ],
      declarations: [
        AssembliesContainerComponent
      ],
      providers: [
        { provide: AssembliesFacade, useFactory: () => assembliesFacadeStub },
        { provide: Router, useFactory: () => routerStub },
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AssembliesContainerComponent);
    component = fixture.componentInstance;
    component.assembly = new AssemblyDto();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should check ngOnInit and ngDestroy calls - deletedAssemblyId$', () => {
    spyOnProperty(assembliesFacadeStub, 'createdAssembly$', 'get').and.returnValue(of(undefined) as any);
    spyOnProperty(assembliesFacadeStub, 'createAssemblyError$', 'get').and.returnValue(of(undefined) as any);
    const deletedAssemblyId = spyOnProperty(assembliesFacadeStub, 'deletedAssemblyId$', 'get');
    deletedAssemblyId.and.returnValue(of('102') as any);
    component.ngOnInit();

    spyOn(assembliesFacadeStub, 'clearDeletedAssembly');
    component.ngOnDestroy();
    expect(assembliesFacadeStub.clearDeletedAssembly).toHaveBeenCalled();
  });

  it('should delete assembly directly if it has no details associated', () => {
    const assembly = new Assembly();
    assembly.id = '1';
    assembly.description = 'sample';
    assembly.members = [];
    assembly.variables = [];
    assembly.wbsItemsByCode = {};
    component.assemblies = [];

    component.assemblies.push(assembly.toDto());
    spyOn(assembliesFacadeStub, 'deleteAssembly');
    component.moreClicked(MoreKeys.Delete, assembly.id);
    expect(assembliesFacadeStub.deleteAssembly).toHaveBeenCalled();
    expect(component.deleteAssemblyhasDetails).toBe(false);
  });

  it('should delete assembly if it has no details associated', () => {
    const assembly = new Assembly();
    assembly.id = '2';
    assembly.description = 'sample assembly';
    assembly.wbsItemsByCode = {};

    const member = new AssemblyMember();
    member.description = 'sample assembly member';
    const variable = new Variable();
    variable.name = 'sample variable';
    assembly.members = [];
    assembly.variables = [];
    assembly.members.push(member);
    assembly.variables.push(variable);

    component.assemblies = [];
    component.assemblies.push(assembly.toDto());
    component.moreClicked(MoreKeys.Delete, assembly.id);
    expect(component.deleteAssemblyhasDetails).toBe(true);
  });

  it('no other option should perform delete If more key selected as delete in more button', () => {
    component.moreClicked(MoreKeys.Edit, undefined);

    // Else part for showAssemblyDeleteConfirmModal
    component.assemblyDeleteConfirmModal = undefined;
    component.showAssemblyDeleteConfirmModal();
    expect(component.idRemoving).toBe(undefined);
  });

  it('should delete assembly when user confirm OK to delete', () => {
    component.idRemoving = '1';
    const assembly = new Assembly();
    assembly.id = '1';
    assembly.description = 'sample';
    assembly.wbsItemsByCode = {};
    assembly.members = [];
    assembly.variables = [];
    component.assemblies = [];

    component.assemblies.push(assembly.toDto());
    spyOn(assembliesFacadeStub, 'deleteAssembly');
    component.assemblyDeleteConfirmOk();
    expect(assembliesFacadeStub.deleteAssembly).toHaveBeenCalled();
  });

  it('should abort delete assembly operation when user confirm cancel to delete', () => {
    component.idRemoving = '1';
    component.assemblyDeleteConfirmCancel();
    expect(component.idRemoving).toBe(undefined);
  });

  it('else part with ngOnInit', () => {
    component.costLibraryId = '12';
    const assembly = new AssemblyDto();
    assembly.libraryId = '12';
    const assemblies = [assembly];

    spyOnProperty(assembliesFacadeStub, 'assembliesByLibraryId$').and.returnValue(of(assemblies) as any);
    component.ngOnInit();
    expect(component.assemblies.length).toBeGreaterThan(0);
    expect(component.columnHeadersLogic.rows.length).toBeGreaterThan(0);

    component.resortedRows('');
    expect(component.assemblies.length).toBeGreaterThan(0);

    component.showSnackbar('', SnackbarEntryActionType.None, SnackbarEntryMessageType.Error);

    component.onKeyPress({ key: KeyboardEventKey.Tab } as KeyboardEvent);

    const event = { key: KeyboardEventKey.Space, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    spyOn(event, 'stopPropagation');
    component.onKeyPress(event);
    expect(event.stopPropagation).toHaveBeenCalled();

    //TODO: fix it
    // spyOnProperty(TestBed.inject(AssembliesFacade), 'error$').and.returnValue(throwError('error'));
    // component.ngOnInit();
    // expect(component.showSnackbar).toBeTruthy();

    // spyOnProperty(TestBed.inject(AssembliesFacade), 'deleteAssemblyError$').and.returnValue(throwError('error'));
    // component.ngOnInit();
    // expect(component.showSnackbar).toBeTruthy();
  });

  it('navigateToAssembly', () => {
    const library = new LibraryDataVM();
    // const systemWbses: WbsVM[] = [];
    // const systemWbs = new WbsVM();
    // systemWbs.id = '1';
    // systemWbs.libraryId = '1';
    // systemWbs.parentWorkBreakDownId = '12';
    // systemWbses.push(systemWbs);
    // library.systemWbses = systemWbses;
    component.library = library;
    component.library.wbsHierarchies = [WbsHierarchy.createSimpleHierarchy("1")];

    const assemblies: AssemblyDto[] = [];
    const assembly = new AssemblyDto();
    assembly.id = '1';
    assembly.code = '2';
    assembly.note = 'test';
    assemblies.push(assembly);
    component.assemblies = assemblies;
    component.navigateToAssembly('1');
    expect(component.assemblies).toBeDefined();
  });

  it('should edit assembly', () => {
    const library = new LibraryDataVM();
    // const systemWbses: WbsItem[] = [];
    // const systemWbs = new WbsItem();
    // systemWbs.id = '1';
    // systemWbs.libraryId = '1';
    // systemWbs.parentWorkBreakDownId = '12';
    // systemWbses.push(systemWbs);
    // library.systemWbses = systemWbses;

    component.library = library;
    const assemblies: AssemblyDto[] = [];
    const assembly = new AssemblyDto();
    assembly.id = '1';
    assembly.description = "test";
    assembly.code = '2';
    assembly.note = 'test';
    assemblies.push(assembly);
    component.assemblies = assemblies;

    component.moreClicked(MoreKeys.Duplicate, assembly.id);
    expect(component.assemblies.length).toBeGreaterThan(0);

    assembly.description = "Copy of test";
    component.moreClicked(MoreKeys.Duplicate, assembly.id);
    expect(component.assemblies.length).toBeGreaterThan(0);

    assembly.description = "Copy 1 of test";
    component.moreClicked(MoreKeys.Duplicate, assembly.id);
    expect(component.assemblies.length).toBeGreaterThan(0);
  });

  it('current assembly need to be updated with created assembly', () => {
    const assembly = new AssemblyDto();
    assembly.id = '1';
    assembly.description = "test";
    assembly.code = '2';
    assembly.note = 'test';

    spyOnProperty(assembliesFacadeStub, 'createdAssembly$', 'get').and.returnValue(of(assembly));
    const fixture = TestBed.createComponent(AssembliesContainerComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.assembly).toEqual(assembly);
  });
});
