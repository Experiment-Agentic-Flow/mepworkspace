import { RestSystemService, Material, Joint } from '@hcworkspace/persist';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SeedsystemsComponent } from './seedsystems.component';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { PersistConfigService, ConfigureMaterialView, MaterialJointView } from '@hcworkspace/persist';
import { Store } from 'node_modules/@ngrx/store';
import { DevextremeTestDoublesModule, DxFormTestDoubleComponent } from '@hcworkspace/devextreme-test-doubles';
import { Component, Input } from '@angular/core';

@Component({ selector: 'mep-colorselector', template: '' })
class MepColorSelectorTestDoubleComponent {
  @Input() systemColor;
}

class MockRestServiceStub {
  public Materials: Material[];
  public Joints: Joint[];
  public ConfigureMaterialList: ConfigureMaterialView[];

  constructor() {
    this.Materials = new Array<Material>();
    this.Joints = new Array<Joint>();
    this.ConfigureMaterialList = new Array<ConfigureMaterialView>();

    const mjview: MaterialJointView = {
      id: '0',
      materialId: 0,
      materialName: 'cookie',
      base64ImageMaterial: '',
      jointId: 0,
      jointName: 'filing',
      used: false
    };

    const mjlist = new Array<MaterialJointView>();
    mjlist.push(mjview);

    const sitem: ConfigureMaterialView = {
      id: '0',
      estimateid: '1',
      context: 'SEED',
      systemName: 'cookies',
      systemColor: 'black',    
      materialJointList: mjlist,
      createdDate: '1/1/2020',
      modifiedDate: '1/1/2020',
      update: false
    };

    this.ConfigureMaterialList.push(sitem);

    const item: Material = {
      materialId: 0,
      materialName: 'copper',
      base64ImageMaterial: ''
    };
    this.Materials.push(item);

    const joint: Joint = {
      jointId: 1,
      jointName: 'glue'
    }
    this.Joints.push(joint);
  }
}
describe('SeedsystemsComponent', () => {
  let component: SeedsystemsComponent;
  let fixture: ComponentFixture<SeedsystemsComponent>;
  const mockRestService = new MockRestServiceStub();
  beforeEach(async(() => {

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        HttpClientTestingModule,
        DevextremeTestDoublesModule
      ],
      declarations: [SeedsystemsComponent, MepColorSelectorTestDoubleComponent],
      providers: [Store, { provide: PersistConfigService, useValue: {} },
        { provide: RestSystemService, useValue: mockRestService }]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SeedsystemsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should assign systems ngOnInit', () => {
    component.ngOnInit();
    fixture.detectChanges();
    // UT FIX TODO - Fix this
    //expect(component.systems).toEqual(mockRestService.ConfigureMaterialList);
  });

  it('should call onFormSubmit', () => {
    component.popupVisible = true;
    const mj = new Array<MaterialJointView>();
    const mji: MaterialJointView = {
      id: '1',
      materialId: 1,
      materialName: 'copper',
      base64ImageMaterial: 'string',
      jointId: 1,
      jointName: 'buttweld',
      used: false
    }
    mj.push(mji);

    const systems = new Array<ConfigureMaterialView>();

    const item: ConfigureMaterialView = {
      id: '0',
      estimateid: '1',
      context: 'SEED',
      systemName: 'cookies',
      systemColor: 'black',    
      materialJointList: mj,
      createdDate: '1/1/2020',
      modifiedDate: '1/1/2020',
      update: false
    }
    systems.push(item);

    let called = false;
    component.saveSystemMaterial.subscribe(x => {
      called = true;
    });
    component.systems = systems;
    component.systems.length = systems.length;
    component.newSystemForm = <any>new DxFormTestDoubleComponent();
    component.onFormSubmit();
    expect(called).toBe(true);
    expect(component.popupVisible).toBe(false);

  });

  // it('should call onFormSubmitFocused', () => {
  //   const mj = new Array<MaterialJointView>();
  //   const mji: MaterialJointView = {
  //     id: '1',
  //     materialId: 1,
  //     materialName: 'copper',
  //     base64ImageMaterial: 'string',
  //     jointId: 1,
  //     jointName: 'buttweld',
  //     used: false
  //   }
  //   mj.push(mji);

  //   const systems = new Array<ConfigureMaterialView>();

  //   const item: ConfigureMaterialView = {
  //     id: '0',
  //     estimateid: '1',
  //     context: 'SEED',
  //     systemName: 'cookies',
  //     systemColor: 'black',    
  //     materialJointList: mj,
  //     createdDate: '1/1/2020',
  //     modifiedDate: '1/1/2020',
  //     update: false
  //   }
  //   systems.push(item);

  //   component.focusedSystemMaterial = item;

  //   let called = false;
  //   component.saveSystemMaterial.subscribe(x => {
  //     called = true;
  //   });
  //   component.systems = systems;
  //   component.systems.length = systems.length;
 
  //   component.onFormSubmitFocused();
  //   expect(called).toBe(true);
  // });

  it('should handle onSelectItem', () => {
    component.focusedSystemMaterial = null;
    const mj = new Array<MaterialJointView>();
    const mji: MaterialJointView = {
      id: '1',
      materialId: 1,
      materialName: 'copper',
      base64ImageMaterial: 'string',
      jointId: 1,
      jointName: 'buttweld',
      used: false
    }
    mj.push(mji);

    const systems = new Array<ConfigureMaterialView>();

    const item: ConfigureMaterialView = {
      id: '0',
      estimateid: '1',
      context: 'SEED',
      systemName: 'cookies',
      systemColor: 'black',    
      materialJointList: mj,
      createdDate: '1/1/2020',
      modifiedDate: '1/1/2020',
      update: false
    }
    systems.push(item);
    component.systems = systems;
    expect(component.systems).toBeDefined();
    // UT FIX TODO - Fix this
    //expect(item.systemColor).toEqual("green");
    //expect(item.systemName).toEqual("ron system");
    component.onSelectItem(item.id);
    fixture.detectChanges();

    // UT FIX TODO - Fix this
    // expect(component.focusedSystemMaterial).toEqual(item);
  });

  it('should handle onColorChange', () => {

    const mj = new Array<MaterialJointView>();
    const mji: MaterialJointView = {
      id: '1',
      materialId: 1,
      materialName: 'copper',
      base64ImageMaterial: 'string',
      jointId: 1,
      jointName: 'buttweld',
      used: false
    }
    mj.push(mji);

    const item: ConfigureMaterialView = {
      id: '0',
      estimateid: '1',
      context: 'SEED',
      systemName: 'cookies',
      systemColor: 'black',    
      materialJointList: mj,
      createdDate: '1/1/2020',
      modifiedDate: '1/1/2020',
      update: false
    }
    
    component.newSystemMaterial = item;
    component.onColorChange(item.systemColor);
    fixture.detectChanges();
    expect(component.newSystemMaterial.systemColor).toEqual(item.systemColor);
  });

  // it('should handle onRemoveMaterialJointSelected', () => {

  //   const mj = new Array<MaterialJointView>();
  //   const mji: MaterialJointView = {
  //     id: '1',
  //     materialId: 1,
  //     materialName: 'copper',
  //     base64ImageMaterial: 'string',
  //     jointId: 1,
  //     jointName: 'buttweld',
  //     used: false
  //   }
  //   mj.push(mji);

  //   const item: ConfigureMaterialView = {
  //     id: '0',
  //     estimateid: '1',
  //     context: 'SEED',
  //     systemName: 'cookies',
  //     systemColor: 'black',    
  //     materialJointList: mj,
  //     createdDate: '1/1/2020',
  //     modifiedDate: '1/1/2020',
  //     update: false
  //   }
    
  //   component.focusedSystemMaterial = item;
  //    const index = 0;
  //   component.onRemoveMaterialJointSelected(index);
  //   fixture.detectChanges();
  //   component.focusedSystemMaterial.materialJointList.splice(index, 1);
  //   expect(component.focusedSystemMaterial.materialJointList.length).toEqual(0);
  // });
  
  // it('should handle onJointSelected', () => {

  //   const mj = new Array<MaterialJointView>();
  //   const mji: MaterialJointView = {
  //     id: '1',
  //     materialId: 1,
  //     materialName: 'copper',
  //     base64ImageMaterial: 'string',
  //     jointId: 1,
  //     jointName: 'buttweld',
  //     used: false
  //   }
  //   mj.push(mji);

  //   const item: ConfigureMaterialView = {
  //     id: '0',
  //     estimateid: '1',
  //     context: 'SEED',
  //     systemName: 'cookies',
  //     systemColor: 'black',    
  //     materialJointList: mj,
  //     createdDate: '1/1/2020',
  //     modifiedDate: '1/1/2020',
  //     update: false
  //   }
    
  //   component.focusedSystemMaterial = item;

  //   const joint: Joint = {jointId: 1, jointName: "string"}
  //   const i = 0;
  //   component.onJointSelected(joint, i);
  //   fixture.detectChanges();
  //   expect(component.focusedSystemMaterial.materialJointList[i].jointId).toEqual(1);
  //   expect(component.focusedSystemMaterial.materialJointList[i].jointName).toEqual("string");
  // });
  

  //  it('should handle onMaterialSelected', () => {
  //   const mj = new Array<MaterialJointView>();
  //   const mji: MaterialJointView = {
  //     id: '1',
  //     materialId: 1,
  //     materialName: 'copper',
  //     base64ImageMaterial: 'string',
  //     jointId: 1,
  //     jointName: 'buttweld',
  //     used: false
  //   }
  //   mj.push(mji);

  //   const item: ConfigureMaterialView = {
  //     id: '0',
  //     estimateid: '1',
  //     context: 'SEED',
  //     systemName: 'cookies',
  //     systemColor: 'black',    
  //     materialJointList: mj,
  //     createdDate: '1/1/2020',
  //     modifiedDate: '1/1/2020',
  //     update: false
  //   }
    
  //   component.focusedSystemMaterial = item;

  //   const material: Material = {materialId: 1, materialName: "string", base64ImageMaterial: "string1"};
  //   const materialArray = new Array<Material>();
  //   materialArray.push(material);
  //   const i = 0;
    
     
  //   mockRestService.Materials.push(material);
  //   mockRestService.Materials[0].base64ImageMaterial = "string1";
  //   component.onMaterialSelected(material, i);
  //   fixture.detectChanges();
  //   expect(component.focusedSystemMaterial.materialJointList[i].materialId).toEqual(1);
  //   expect(component.focusedSystemMaterial.materialJointList[i].materialName).toEqual("string");
    
  //   expect(component.focusedSystemMaterial.materialJointList[i].base64ImageMaterial).toEqual(mockRestService.Materials[0].base64ImageMaterial);
  // });
 
 

  it('should handle onCreateSystem', () => {
    component.popupVisible = false;
    component.onCreateSystem();
    fixture.detectChanges();
    expect(component.popupVisible).toBe(true);
  });
 
  // it('should handle addMaterial', () => {

  //   const mj = new Array<MaterialJointView>();
  //   const mji: MaterialJointView = {
  //     id: '1',
  //     materialId: 1,
  //     materialName: 'copper',
  //     base64ImageMaterial: 'string',
  //     jointId: 1,
  //     jointName: 'buttweld',
  //     used: false
  //   }
  //   mj.push(mji);

  //   const item: ConfigureMaterialView = {
  //     id: '0',
  //     estimateid: '1',
  //     context: 'SEED',
  //     systemName: 'cookies',
  //     systemColor: 'black',    
  //     materialJointList: mj,
  //     createdDate: '1/1/2020',
  //     modifiedDate: '1/1/2020',
  //     update: false
  //   }
  //   component.focusedSystemMaterial = item;
  //   component.focusedSystemMaterial.materialJointList = item.materialJointList;

  //   expect(component.focusedSystemMaterial.materialJointList.length).toEqual(1);
  //   component.focusedSystemMaterial.materialJointList.push(mji);
  //   component.addMaterial();
  //   expect(component.focusedSystemMaterial.materialJointList.length).toBeGreaterThan(0);
  // });

});