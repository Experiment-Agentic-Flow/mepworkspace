/* eslint-disable @typescript-eslint/no-unused-vars */
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AssemblyFolder } from '@hcworkspace/shared/assemblies/model';
import { AssembliesComponent } from './assemblies.component';


describe('AssembliesComponent', () => {
  let component: AssembliesComponent;
  let fixture: ComponentFixture<AssembliesComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      declarations: [ AssembliesComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AssembliesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });


  it('should set selectedFolderItem when call selectedFolder method', () => {
     const item ={
      id: '2',
      parentId: '1',
      folderName: 'Emergency Folder 2',
      path :'path',
      hasItems: false
    };

    component.selectedFolderChanged(item as AssemblyFolder);
    expect( component.selectedFolderItem).toEqual(item);
  });
});
