/* eslint-disable arrow-body-style */
/* eslint-disable prefer-arrow/prefer-arrow-functions */
/* eslint-disable @typescript-eslint/consistent-type-assertions */
import { MockService, MockComponent } from 'ng-mocks';
import { AssembliesGridConfig } from './configuration/assemblies-grid-config';
/* eslint-disable @typescript-eslint/no-unused-vars */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AssembliesGridComponent } from './assemblies-grid.component';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MEPGridOptions, MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { By } from '@angular/platform-browser';
import { AssembliesService } from '@hcworkspace/shared/assemblies/data-access';
import { of } from 'rxjs';
import { Router } from '@angular/router';

describe('AssembliesGridComponent', () => {
  let component: AssembliesGridComponent;
  let fixture: ComponentFixture<AssembliesGridComponent>;

  beforeEach(async () => {
    const mockGridOptions = <MEPGridOptions>{
      columns: [{ dataField: 'name' }, { dataField: 'distributorId' }],
      toolbarOptions: <any>{},
    };
    const gridConfigStub = MockService(AssembliesGridConfig, {
      getGridOptions: () => {
        return mockGridOptions;
      },
    });

    const assembliesServiceStub = MockService(AssembliesService, {
      getAssembliesGridDataSource: () => of([]),
    });

    const routerStub: Router = <any>{
      navigateByUrl() {},
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [AssembliesGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: AssembliesGridConfig, useFactory: () => gridConfigStub },
        { provide: AssembliesService, useFactory: () => assembliesServiceStub },
        { provide: Router, useFactory: () => MockService(Router, routerStub) },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AssembliesGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Grid configuration', () => {
    it('should set grid configurations', () => {
      const assembliesService = TestBed.inject(AssembliesService);
      spyOn(assembliesService, 'getAssembliesGridDataSource').and.returnValue(
        of([
          {
            assemblyDescription: 'assemblyDescription',
            createdDate: null,
            createdBy: 'createdBy',
            modifiedDate: null,
            modifiedBy: 'modifiedBy',
          },
        ])
      );

      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;
      component.selectedFolder = { id: 'testFolder' } as any;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      expect(mepGrid.gridOptions.editing.mode).toEqual('cell');
      expect(mepGrid.gridOptions.toolbarOptions.visible).toEqual(true);
      expect(mepGrid.gridOptions.scrolling.showScrollbar).toEqual('onHover');
      expect(mepGrid.gridOptions.scrolling.columnRenderingMode).toEqual('virtual');
    });
  });

  it('should remove loading spinner when data is loaded', () => {
    const assembliesService = TestBed.inject(AssembliesService);
    spyOn(assembliesService, 'getAssembliesGridDataSource').and.returnValue(
      of([
        {
          assemblyDescription: 'assemblyDescription',
          createdDate: null,
          createdBy: 'createdBy',
          modifiedDate: null,
          modifiedBy: 'modifiedBy',
        },
      ])
    );

    const fixture = TestBed.createComponent(AssembliesGridComponent);
    const component = fixture.componentInstance;
    component.selectedFolder = { id: 'testFolder' } as any;

    fixture.detectChanges();

    expect(component.isSpinnerVisible).toBeFalsy();
  });

  it('hasAssemblies should be false if there are no assemblies', () => {
    const assembliesService = TestBed.inject(AssembliesService);
    spyOn(assembliesService, 'getAssembliesGridDataSource').and.returnValue(of(undefined));

    const fixture = TestBed.createComponent(AssembliesGridComponent);
    const component = fixture.componentInstance;
    component.selectedFolder = { id: 'testFolder' } as any;

    fixture.detectChanges();

    expect(component.hasAssemblies).toBeFalsy();
  });

  it('should set selectedFolderValue when you change the selectedFolder', () => {
    const item = {
      id: '2',
      parentId: '1',
      folderName: 'Emergency Folder 2',
      path: 'path',
      hasItems: false,
    };
    component.selectedFolder = item;
    expect(component.selectedFolderValue).toEqual(item);
  });

  it('should not set selectedFolderValue when selectedFolder is undefined ', () => {
    component.selectedFolder = undefined;
    expect(component.selectedFolderValue).toEqual(undefined);
  });

  describe('onRowDblClick', () => {
    it('should navigate to assembly builder page on onRowDblClick', () => {
      const fixture = TestBed.createComponent(AssembliesGridComponent);
      const component = fixture.componentInstance;
      const routerStub = <Router>TestBed.inject(Router);
      const routeSpy = spyOn(routerStub, 'navigateByUrl');

      const expected = 'test';
      const fakeEvent = { data: { id: expected } };

      component.onRowDblClick(fakeEvent);
      expect(routeSpy).toHaveBeenCalledWith(`/assembly-builder/${expected}`);
    });
  });
});
