/* tslint:disable:no-unused-variable */
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { AssembliesService } from '@hcworkspace/ctui/assemblies/data-access';
import { AssemblyFolder } from '@hcworkspace/ctui/assemblies/model';

import { FolderTreeComponent } from './folder-tree.component';


describe('FolderTreeComponent', () => {
  let component: FolderTreeComponent;
  let fixture: ComponentFixture<FolderTreeComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      declarations: [ FolderTreeComponent ],
      providers: [{ provide: AssembliesService},]
    })
    .compileComponents();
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
  //   const assembliesFolders:AssemblyFolder[] = <any>[
  //     { AssemblyFolderName: 'Folder 1'},
  //     { AssemblyFolderName: 'Folder 2'},
  //   ];
  //   const service = TestBed.inject(AssembliesService);
  //   const spy = spyOn(service, 'getAssembliesFolders').and.returnValue(assembliesFolders);
  //   const fixture = TestBed.createComponent(FolderTreeComponent);
  //   fixture.detectChanges();

  //   expect(spy).toHaveBeenCalledTimes(1);
  //   expect(fixture.componentInstance.assembliesFoldersDataSource).toEqual(assembliesFolders);
  // });
});
