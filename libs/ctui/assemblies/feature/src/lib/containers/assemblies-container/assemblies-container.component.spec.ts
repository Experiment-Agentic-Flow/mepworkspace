/* eslint-disable @typescript-eslint/no-unused-vars */
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AssemblyFolder } from '@hcworkspace/ctui/assemblies/model';
import { AssembliesContainerComponent } from './assemblies-container.component';


describe('AssembliesContainerComponent', () => {
  let component: AssembliesContainerComponent;
  let fixture: ComponentFixture<AssembliesContainerComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      declarations: [ AssembliesContainerComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AssembliesContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });


  it('should set selectedFolderItem when call selectedFolder method', () => {
     const item ={
      Id: '2',
      ParentId: '1',
      FolderName: 'Emergency Folder 2',
      Path :'path',
      HasItems: false
    };

    component.selectedFolder(item as AssemblyFolder);
    expect( component.selectedFolderItem).toEqual(item);
  });
});
