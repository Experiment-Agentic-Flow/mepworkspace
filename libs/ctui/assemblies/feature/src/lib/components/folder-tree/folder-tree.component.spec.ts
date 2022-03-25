import { HttpClientTestingModule } from '@angular/common/http/testing';
/* tslint:disable:no-unused-variable */
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AssembliesConfig, AssembliesService } from '@hcworkspace/ctui/assemblies/data-access';
import { AssemblyFolder } from '@hcworkspace/ctui/assemblies/model';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { FolderTreeComponent, ROOT_FOLDER } from './folder-tree.component';

describe('FolderTreeComponent', () => {
  let component: FolderTreeComponent;
  let fixture: ComponentFixture<FolderTreeComponent>;

  const assembliesServiceStub = MockService(AssembliesService, {
    getAssembliesGridDataSource: () => {
      return of([]);
    },
  });

  beforeEach(() => {
    const config: AssembliesConfig = <any>{};

    TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      declarations: [FolderTreeComponent],
      imports: [HttpClientTestingModule],
      providers: [
        { provide: AssembliesService, useFactory: () => assembliesServiceStub },
        { provide: AssembliesConfig, useFactory: () => config }]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FolderTreeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('tree list columns configuration check (name and visibility)', () => {
    fixture = TestBed.createComponent(FolderTreeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const dxTreeElement = fixture.debugElement.query(By.css('#assembliesTreeList'));
    const columns = dxTreeElement.nativeElement.querySelectorAll('dxi-column');

    const expectedColumnFields = { Id: false, ParentId: false, FolderName: true };

    expect(columns.length).toEqual(3);
    columns.forEach(col => {
      const dataField = col.getAttribute('datafield');
      const visibility = col.visible;
      expect(visibility).toEqual(expectedColumnFields[dataField]);
    });
  });

  describe('assembliesFoldersDataSource.load', () => {
    it('should not call any service method when loadOptions.parentIds is empty', () => {
      const assembliesFolders: AssemblyFolder[] = <any>[
        { Id: "123", FolderName: 'Folder 1' },
        { Id: "wdq311", FolderName: 'Folder 2' },
      ];
      const service = TestBed.inject(AssembliesService);
      const spyByPath = spyOn(service, 'getAssembliesForFolderByParentPath').and.returnValue(of(assembliesFolders));
      const spyById = spyOn(service, 'getAssembliesForFolderByParentId').and.returnValue(of(assembliesFolders));

      fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const dxTreeElement = fixture.debugElement.query(By.css('#assembliesTreeList'));
      dxTreeElement.componentInstance.assembliesFoldersDataSource.load({});

      expect(spyByPath).not.toHaveBeenCalled();
      expect(spyById).not.toHaveBeenCalled();
    });

    it('should not call any service method when loadOptions is null', () => {
      const assembliesFolders: AssemblyFolder[] = <any>[
        { Id: "123", FolderName: 'Folder 1' },
        { Id: "wdq311", FolderName: 'Folder 2' },
      ];
      const service = TestBed.inject(AssembliesService);
      const spyByPath = spyOn(service, 'getAssembliesForFolderByParentPath').and.returnValue(of(assembliesFolders));
      const spyById = spyOn(service, 'getAssembliesForFolderByParentId').and.returnValue(of(assembliesFolders));

      fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const dxTreeElement = fixture.debugElement.query(By.css('#assembliesTreeList'));
      dxTreeElement.componentInstance.assembliesFoldersDataSource.load(null);

      expect(spyByPath).not.toHaveBeenCalled();
      expect(spyById).not.toHaveBeenCalled();
    });

    it('should call get folders by path when key is <c>ROOT_FOLDER</c>', () => {
      const assembliesFolders: AssemblyFolder[] = <any>[
        { Id: "123", FolderName: 'Folder 1' },
        { Id: "wdq311", FolderName: 'Folder 2' },
      ];
      const service = TestBed.inject(AssembliesService);
      const spy = spyOn(service, 'getAssembliesForFolderByParentPath').and.returnValue(of(assembliesFolders));

      fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const dxTreeElement = fixture.debugElement.query(By.css('#assembliesTreeList'));
      dxTreeElement.componentInstance.assembliesFoldersDataSource.load({ parentIds: [ROOT_FOLDER] });

      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should call get folders by id when last key is NOT <c>ROOT_FOLDER</c>', () => {
      const assembliesFolders: AssemblyFolder[] = <any>[
        { Id: "123", FolderName: 'Folder 1' },
        { Id: "wdq311", FolderName: 'Folder 2' },
      ];
      const service = TestBed.inject(AssembliesService);
      const spy = spyOn(service, 'getAssembliesForFolderByParentId').and.returnValue(of(assembliesFolders));

      fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const dxTreeElement = fixture.debugElement.query(By.css('#assembliesTreeList'));
      dxTreeElement.componentInstance.assembliesFoldersDataSource.load({ parentIds: [ROOT_FOLDER, "123-s-2-"] });

      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should emit the row selection event when call onSelectionChanged', () => {
    const fixture = TestBed.createComponent(FolderTreeComponent);
    component = fixture.componentInstance;
    const spyOnSelectedFolderChanged = spyOn(component.selectedFolder, 'emit');

    const assembliesFolders: AssemblyFolder = <any>{ AssemblyFolderName: 'Folder 1' };

    component.onSelectionChanged(<any>{ selectedRowKeys: [assembliesFolders] });
    fixture.detectChanges();
    expect(spyOnSelectedFolderChanged).toHaveBeenCalledTimes(1);
  });
});
