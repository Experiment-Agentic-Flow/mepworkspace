import { HttpClientTestingModule } from '@angular/common/http/testing';
/* tslint:disable:no-unused-variable */
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AssembliesConfig, AssembliesService } from '@hcworkspace/ctui/assemblies/data-access';
import { AssemblyFolder } from '@hcworkspace/ctui/assemblies/model';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { FolderTreeComponent } from './folder-tree.component';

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

  // it('should set the assembliesFoldersDataSource', () => {
  //   const assembliesFolders: AssemblyFolder[] = <any>[
  //     { FolderName: 'Folder 1' },
  //     { FolderName: 'Folder 2' },
  //   ];
  //   const service = TestBed.inject(AssembliesService);
  //   const spy = spyOn(service, 'getAssembliesForFolderByParentPath').and.returnValue(of(assembliesFolders));
  //   const fixture = TestBed.createComponent(FolderTreeComponent);
  //   fixture.componentInstance;

  //   expect(spy).toHaveBeenCalledTimes(1);
  //   expect(fixture.componentInstance.assembliesFoldersDataSource).toEqual(assembliesFolders);
  // });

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
