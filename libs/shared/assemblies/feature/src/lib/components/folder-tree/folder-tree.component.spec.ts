/* eslint-disable prefer-arrow/prefer-arrow-functions */
/* eslint-disable @typescript-eslint/consistent-type-assertions */
import { HttpClientTestingModule } from '@angular/common/http/testing';
/* tslint:disable:no-unused-variable */
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed, flush, fakeAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AssembliesConfig, AssembliesService } from '@hcworkspace/shared/assemblies/data-access';
import { AssemblyFolder } from '@hcworkspace/shared/assemblies/model';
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
        { provide: AssembliesConfig, useFactory: () => config },
      ],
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

    const expectedColumnFieldsNameAndVisibilityPair = { id: false, parentId: false, folderName: true, _: true };

    expect(columns.length).toEqual(4);
    columns.forEach((col) => {
      const dataField = col.getAttribute('datafield');
      const visibility = col.visible;
      expect(visibility).toEqual(expectedColumnFieldsNameAndVisibilityPair[dataField]);
    });
  });

  describe('assembliesFoldersDataSource.load', () => {
    it('should not call any service method when loadOptions.parentIds is empty', () => {
      const assembliesFolders: AssemblyFolder[] = <any>[
        { id: '123', folderName: 'Folder 1' },
        { id: 'wdq311', folderName: 'Folder 2' },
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
        { id: '123', folderName: 'Folder 1' },
        { id: 'wdq311', folderName: 'Folder 2' },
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
        { id: '123', folderName: 'Folder 1' },
        { id: 'wdq311', folderName: 'Folder 2' },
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
        { id: '123', folderName: 'Folder 1' },
        { id: 'wdq311', folderName: 'Folder 2' },
      ];
      const service = TestBed.inject(AssembliesService);
      const spy = spyOn(service, 'getAssembliesForFolderByParentId').and.returnValue(of(assembliesFolders));

      fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const dxTreeElement = fixture.debugElement.query(By.css('#assembliesTreeList'));
      dxTreeElement.componentInstance.assembliesFoldersDataSource.load({ parentIds: [ROOT_FOLDER, '123-s-2-'] });

      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  describe('onSelectionChanged', () => {
    it('should emit the row selection event when call onSelectionChanged', () => {
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;
      const spyOnSelectedFolderChanged = spyOn(component.selectedFolder, 'emit');

      const assembliesFolders: AssemblyFolder = <any>{ folderName: 'Folder 1' };

      component.onSelectionChanged(<any>{ selectedRowKeys: [assembliesFolders] });
      fixture.detectChanges();
      expect(spyOnSelectedFolderChanged).toHaveBeenCalledTimes(1);
    });
  });

  describe('isRowSelected', () => {
    [null, undefined].forEach((value) =>
      it('should return false when tree component is ${value}', () => {
        const fixture = TestBed.createComponent(FolderTreeComponent);
        component = fixture.componentInstance;

        const result = component.isRowSelected('', value);

        expect(result).toBeFalsy();
      })
    );

    it('should return false when tree component has no selected row key', () => {
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;

      const treeMock = {
        isRowSelected() {
          return false;
        },
      };
      const spyOnGetSelectedRowKeys = spyOn(treeMock, 'isRowSelected').and.returnValue(false);
      const result = component.isRowSelected('123', treeMock);

      expect(result).toBeFalsy();
      expect(spyOnGetSelectedRowKeys).toHaveBeenCalledTimes(1);
    });

    it('should return false when tree component has no selected row key', () => {
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;

      const treeMock = {
        isRowSelected() {
          return false;
        },
      };
      const spyOnGetSelectedRowKeys = spyOn(treeMock, 'isRowSelected').withArgs('123456789').and.returnValue(true);
      const result = component.isRowSelected('123456789', treeMock);

      expect(result).toBeTruthy();
      expect(spyOnGetSelectedRowKeys).toHaveBeenCalledTimes(1);
    });
  });
  describe('onRowCollapsed', () => {
    it('should select the parent node when the row is collapsed and selected node is not undefined', fakeAsync(() => {
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.treeList = <any>{
        instance: <any>{
          selectRows: jasmine.createSpy('selectRows').and.returnValue('11'),
          deselectRows: jasmine.createSpy('deselectRows').and.returnValue('111'),
          // eslint-disable-next-line prefer-arrow/prefer-arrow-functions
          getSelectedRowsData() {
            return [{ id: '123456' }];
          },
          getDataSource: () =>
            <any>{
              store: () =>
                <any>{
                  load: () =>
                    new Promise<any[]>((resolve, reject) => {
                      resolve(<any>[{ id: '1', hasAnnotation: true }]);
                    }),
                },
            },
        },
      };
      const element = {
        key: 'id123',
      };
      const spyOnOIsParentForNode = spyOn(component, 'isParentForNode').and.returnValue(true);

      component.onRowCollapsed(element);

      fixture.detectChanges();
      flush();
      expect(component.treeList.instance.selectRows).toHaveBeenCalled();
      expect(component.treeList.instance.deselectRows).toHaveBeenCalled();
      expect(spyOnOIsParentForNode).toHaveBeenCalled();
    }));

    it('should not select the parent node when the row is collapsed and selected node is the same  with collapsed node ', fakeAsync(() => {
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.treeList = <any>{
        instance: <any>{
          selectRows: jasmine.createSpy('selectRows').and.returnValue('11'),
          deselectRows: jasmine.createSpy('deselectRows').and.returnValue('111'),
          // eslint-disable-next-line prefer-arrow/prefer-arrow-functions
          getSelectedRowsData() {
            return [{ id: '11' }];
          },
          getDataSource: () =>
            <any>{
              store: () =>
                <any>{
                  load: () =>
                    new Promise<any[]>((resolve, reject) => {
                      resolve(<any>[{ id: '1', hasAnnotation: true }]);
                    }),
                },
            },
        },
      };
      const element = {
        key: '11',
      };
      const spyOnOIsParentForNode = spyOn(component, 'isParentForNode').and.returnValue(true);

      component.onRowCollapsed(element);

      fixture.detectChanges();
      flush();
      expect(component.treeList.instance.selectRows).not.toHaveBeenCalled();
      expect(component.treeList.instance.deselectRows).not.toHaveBeenCalled();
      expect(spyOnOIsParentForNode).not.toHaveBeenCalled();
    }));

    it('should not select the parent node when the row is collapsed and collapsed node is not parent ', fakeAsync(() => {
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.treeList = <any>{
        instance: <any>{
          selectRows: jasmine.createSpy('selectRows').and.returnValue('11'),
          deselectRows: jasmine.createSpy('deselectRows').and.returnValue('111'),
          // eslint-disable-next-line prefer-arrow/prefer-arrow-functions
          getSelectedRowsData() {
            return [{ id: '11' }];
          },
          getDataSource: () =>
            <any>{
              store: () =>
                <any>{
                  load: () =>
                    new Promise<any[]>((resolve, reject) => {
                      resolve(<any>[{ id: '1', hasAnnotation: true }]);
                    }),
                },
            },
        },
      };
      const element = {
        key: '12331',
      };
      const spyOnOIsParentForNode = spyOn(component, 'isParentForNode').and.returnValue(false);

      component.onRowCollapsed(element);

      fixture.detectChanges();
      flush();
      expect(component.treeList.instance.selectRows).not.toHaveBeenCalled();
      expect(component.treeList.instance.deselectRows).not.toHaveBeenCalled();
      expect(spyOnOIsParentForNode).toHaveBeenCalled();
    }));

    it('should not select the parent node when the row is collapsed and selected node is undefined', fakeAsync(() => {
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.treeList = <any>{
        instance: <any>{
          selectRows: jasmine.createSpy('selectRows').and.returnValue('11'),
          deselectRows: jasmine.createSpy('deselectRows').and.returnValue('111'),
          getSelectedRowsData() {
            return [undefined];
          },
          getDataSource: () =>
            <any>{
              store: () =>
                <any>{
                  load: () =>
                    new Promise<any[]>((resolve, reject) => {
                      resolve(<any>[{ id: '1', hasAnnotation: true }]);
                    }),
                },
            },
        },
      };
      const element = {
        key: 'id123',
      };

      component.onRowCollapsed(element);

      fixture.detectChanges();
      flush();
      expect(component.treeList.instance.selectRows).not.toHaveBeenCalled();
    }));

    it('isParentForNode should return true when collapsedId is the same with parentId  ', () => {
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;

      const result = component.isParentForNode('123456789', '123456789');
      expect(result).toBeTruthy();
    });

    it('isParentForNode should return true when collapsedId is parent ', () => {
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;
      component.treeList = <any>{
        instance: <any>{
          selectRows: jasmine.createSpy('selectRows').and.returnValue('11'),
          deselectRows: jasmine.createSpy('deselectRows').and.returnValue('111'),
          // eslint-disable-next-line prefer-arrow/prefer-arrow-functions
          getNodeByKey() {
            return { data: { id: '123456789' ,parentId: '2' } };
          },
          getDataSource: () =>
            <any>{
              store: () =>
                <any>{
                  load: () =>
                    new Promise<any[]>((resolve, reject) => {
                      resolve(<any>[{ id: '1', hasAnnotation: true }]);
                    }),
                },
            },
        },
      };

      const result = component.isParentForNode('123456789', '12345678922');
      expect(result).toBeTruthy();
    });

    it('isParentForNode should return false when collapsedId is not parent ', () => {
      const fixture = TestBed.createComponent(FolderTreeComponent);
      component = fixture.componentInstance;
      component.treeList = <any>{
        instance: <any>{
          selectRows: jasmine.createSpy('selectRows').and.returnValue('11'),
          deselectRows: jasmine.createSpy('deselectRows').and.returnValue('111'),
          // eslint-disable-next-line prefer-arrow/prefer-arrow-functions
          getNodeByKey() {
            return { data: { id: 'a111', parentId:null } };
          },
          getDataSource: () =>
            <any>{
              store: () =>
                <any>{
                  load: () =>
                    new Promise<any[]>((resolve, reject) => {
                      resolve(<any>[{ id: '1', hasAnnotation: true }]);
                    }),
                },
            },
        },
      };

      const result = component.isParentForNode('123', '45');
      expect(result).toBeFalsy();
    });
  });
});
