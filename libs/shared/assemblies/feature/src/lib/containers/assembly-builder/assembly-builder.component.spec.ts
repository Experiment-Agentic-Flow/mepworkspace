/* tslint:disable:no-unused-variable */
import { async, TestBed } from '@angular/core/testing';
import { AssembliesFacade } from '@hcworkspace/shared/assemblies/data-access';
import { AssemblyFolder } from '@hcworkspace/shared/assemblies/model';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';

import { AssemblyBuilderComponent } from './assembly-builder.component';

describe('AssemblyBuilderComponent', () => {
  const assembliesFacadeStub = {
    selectedFolder$: of({} as AssemblyFolder)
  };
  const stateServiceStub = MockService(StateService, {
    selectedCustomerId$: of("")
  });

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [AssemblyBuilderComponent],
      providers: [
        { provide: AssembliesFacade, useFactory: () => assembliesFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
      // schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  }));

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

  describe('ngOnInit', () => {
    it('selectedCustomerId$ subscription', () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedCustomerId$ = of("12345");
      const fixture = TestBed.createComponent(AssemblyBuilderComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'setupBreadCrumb');

      fixture.detectChanges();

      expect(component.currentCustomerId).toEqual("12345");

    });

    it('selectedFolder$ subscription', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      const expectedAssemblyFolder = { id: '123456', path: 'assemblies/Sewerage_0/Pipe_0' } as AssemblyFolder;
      assembliesFacade.selectedFolder$ = of(expectedAssemblyFolder);

      const fixture = TestBed.createComponent(AssemblyBuilderComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'setupBreadCrumb');

      fixture.detectChanges();

      expect(component.selectedFolderPath).toEqual(expectedAssemblyFolder.path);
    });

    it('should set breadCrumbs to null when selectedFolderPath is null', () => {
      const assembliesFacade = TestBed.inject(AssembliesFacade);
      assembliesFacade.selectedFolder$ = of(null);

      const fixture = TestBed.createComponent(AssemblyBuilderComponent);
      const component = fixture.componentInstance;
      component.selectedFolderPath = null;

      fixture.detectChanges();

      expect(component.breadCrumbs).toBeNull();
    });

    it('setupBreadCrumb() should set up the folder breadcrumb for current selectedFolderPath', () => {
      const fixture = TestBed.createComponent(AssemblyBuilderComponent);
      const component = fixture.componentInstance;
      const spyFilterFoldersFromRoot = spyOn(component, 'filterFoldersFromRoot').and.callThrough();

      component.selectedFolderPath = "assemblies/Sewerage_0/Pipe_0";

      fixture.detectChanges();

      expect(component.breadCrumbs.length).toEqual(3);
    });
  });
});
