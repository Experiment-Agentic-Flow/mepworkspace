import { of } from 'rxjs';
/* tslint:disable:no-unused-variable */
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { AssembliesService } from '@hcworkspace/ctui/assemblies/data-access';
import { MockService } from 'ng-mocks';

import { FolderTreeComponent } from './folder-tree.component';
import { AssemblyFolder } from '@hcworkspace/ctui/assemblies/model';

describe('FolderTreeComponent', () => {
  let component: FolderTreeComponent;
  let fixture: ComponentFixture<FolderTreeComponent>;

  const assembliesServiceStub = MockService(AssembliesService, {
    getAssembliesGridDataSource: () => {
      return of([]);
    },
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      declarations: [FolderTreeComponent],
      providers: [{ provide: AssembliesService, useFactory: () => assembliesServiceStub }],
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
