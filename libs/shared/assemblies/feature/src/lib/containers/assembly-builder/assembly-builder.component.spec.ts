/* tslint:disable:no-unused-variable */
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { AssembliesConfig, AssembliesService, AssetManagerConfig } from '@hcworkspace/shared/assemblies/data-access';
import { IAssetManager } from '@trimble-creator/creator-craft-table/lib/manager/IAssetManager';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';

import { AssemblyBuilderComponent } from './assembly-builder.component';

describe('AssemblyBuilderComponent', () => {
  let component: AssemblyBuilderComponent;
  let fixture: ComponentFixture<AssemblyBuilderComponent>;

  const assetManager: IAssetManager = {
    addItem() {
      return '';
    },
    getAssembly() {},
    getItems() {
      return [];
    },
    updateAssemblyName() {},
    updateItem() {},
    getItem() {
      return null;
    },
    deleteItem() {},
    clearInMemoryDatabase() {},
    createAssembly() {
      return of(true);
    },
    getViewer(){
      return null;
    },
    fitGridToView(){

    },
     initWeb3d(){
      return  null;
    },
     init(){}
  } as any;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [AssemblyBuilderComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: AssembliesService, useFactory: () => MockService(AssembliesService) },
        { provide: AssetManagerConfig, useFactory: () => assetManager },
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AssemblyBuilderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit a validateAssembly event if details in the assembly grid have changed', () => {
    component.onValidateAssembly(true);

    expect(component.isAssemblyValid).toBeTruthy();
  });
});
