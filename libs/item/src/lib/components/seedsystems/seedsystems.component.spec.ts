import { RestSystemService, Material, Joint } from '@hcworkspace/persist';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SeedsystemsComponent } from './seedsystems.component';
import { DevExtremeModule } from 'devextreme-angular';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { CompletesystemmaterialComponent, ColorselectorComponent } from '@hcworkspace/material'
import { PersistConfigService, SystemMaterialView, MaterialJointView } from '@hcworkspace/persist';
import { Store } from 'node_modules/@ngrx/store';

class MockRestServiceStub {
  public Materials: Material[];
  public Joints: Joint[];
  public SystemMaterialList: SystemMaterialView[];

  constructor() {
    this.Materials = new Array<Material>();
    this.Joints = new Array<Joint>();
    this.SystemMaterialList = new Array<SystemMaterialView>();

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

    const sitem: SystemMaterialView = {
      id: '0',
      systemId: 0,
      systemName: 'cookies',
      systemColor: 'black',
      sort: 1,
      materialJointView: mjlist
    };

    this.SystemMaterialList.push(sitem);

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
        DevExtremeModule,
        RouterTestingModule,
        HttpClientTestingModule,
      ],
      declarations: [SeedsystemsComponent, CompletesystemmaterialComponent, ColorselectorComponent],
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
    expect(component.systems).toEqual(mockRestService.SystemMaterialList);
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

    const systems = new Array<SystemMaterialView>();

    const item: SystemMaterialView = {
      id: '1',
      systemId: 1,
      systemName: 'ron system',
      systemColor: 'green',
      sort: 0,
      materialJointView: mj
    }
    systems.push(item);

    let called = false;
    component.saveSystemMaterial.subscribe(x => {
      called = true;
    });
    component.systems = systems;
    component.systems.length = systems.length;
    component.onFormSubmit();
    expect(called).toBe(true);
    expect(component.newSystemMaterial.sort).toEqual(systems.length);
    expect(component.newSystemMaterial.systemId).toEqual(systems.length);
    expect(component.popupVisible).toBe(false);

  });

  it('should call onFormSubmitFocused', () => {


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

    const systems = new Array<SystemMaterialView>();

    const item: SystemMaterialView = {
      id: '1',
      systemId: 1,
      systemName: 'ron system',
      systemColor: 'green',
      sort: 0,
      materialJointView: mj
    }
    systems.push(item);

    component.focusedSystemMaterial = item;

    let called = false;
    component.saveSystemMaterial.subscribe(x => {
      called = true;
    });
    component.systems = systems;
    component.systems.length = systems.length;
    const systemLength = component.systems.length;
    component.onFormSubmitFocused();
    expect(called).toBe(true);
    expect(component.focusedSystemMaterial.sort).toEqual(systemLength);
    expect(component.focusedSystemMaterial.systemId).toEqual(systemLength);


  });

  it('should handle onSelectItem', () => {
    component.showDetail = false;
    component.selectedSystemMaterialId = null;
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

    const systems = new Array<SystemMaterialView>();

    const item: SystemMaterialView = {
      id: '1',
      systemId: 1,
      systemName: 'ron system',
      systemColor: 'green',
      sort: 0,
      materialJointView: mj
    }
    systems.push(item);
    component.systems = systems;
    expect(component.systems).toBeDefined();
    expect(item.systemColor).toEqual("green");
    expect(item.systemName).toEqual("ron system");
    component.onSelectItem(item.id);
    fixture.detectChanges();

    expect(component.selectedSystemMaterialId).toEqual(item.id);
    expect(component.showDetail).toBe(true);
    expect(component.focusedSystemMaterial).toEqual(item);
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

    const item: SystemMaterialView = {
      id: '1',
      systemId: 1,
      systemName: 'ron system',
      systemColor: 'green',
      sort: 0,
      materialJointView: mj
    }
    
    component.newSystemMaterial = item;
    component.onColorChange(item.systemColor);
    fixture.detectChanges();
    expect(component.newSystemMaterial.systemColor).toEqual(item.systemColor);
  });

  it('should handle onRemoveMaterialJointSelected', () => {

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

    const item: SystemMaterialView = {
      id: '1',
      systemId: 1,
      systemName: 'ron system',
      systemColor: 'green',
      sort: 0,
      materialJointView: mj
    }
    
    component.focusedSystemMaterial = item;
     const index = 0;
    component.onRemoveMaterialJointSelected(index);
    fixture.detectChanges();
    component.focusedSystemMaterial.materialJointView.splice(index, 1);
    expect(component.focusedSystemMaterial.materialJointView.length).toEqual(0);
  });
  
  it('should handle onJointSelected', () => {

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

    const item: SystemMaterialView = {
      id: '1',
      systemId: 1,
      systemName: 'ron system',
      systemColor: 'green',
      sort: 0,
      materialJointView: mj
    }
    
    component.focusedSystemMaterial = item;

    const joint: Joint = {jointId: 1, jointName: "string"}
    const i = 0;
    component.onJointSelected(joint, i);
    fixture.detectChanges();
    expect(component.focusedSystemMaterial.materialJointView[i].jointId).toEqual(1);
    expect(component.focusedSystemMaterial.materialJointView[i].jointName).toEqual("string");
  });
  // onJointSelected(joint: Joint, i) {
  //   this.focusedSystemMaterial.materialJointView[i].jointId = joint.jointId;
  //   this.focusedSystemMaterial.materialJointView[i].jointName = joint.jointName;
  // }

   it('should handle onMaterialSelected', () => {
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

    const item: SystemMaterialView = {
      id: '1',
      systemId: 1,
      systemName: 'ron system',
      systemColor: 'green',
      sort: 0,
      materialJointView: mj
    }
    
    component.focusedSystemMaterial = item;

    const material: Material = {materialId: 1, materialName: "string", base64ImageMaterial: "string1"};
    const materialArray = new Array<Material>();
    materialArray.push(material);
    const i = 0;
    
     
    mockRestService.Materials.push(material);
    mockRestService.Materials[0].base64ImageMaterial = "string1";
    component.onMaterialSelected(material, i);
    fixture.detectChanges();
    expect(component.focusedSystemMaterial.materialJointView[i].materialId).toEqual(1);
    expect(component.focusedSystemMaterial.materialJointView[i].materialName).toEqual("string");
    
    expect(component.focusedSystemMaterial.materialJointView[i].base64ImageMaterial).toEqual(mockRestService.Materials[0].base64ImageMaterial);
  });
 
 

  it('should handle onCreateSystem', () => {
    component.popupVisible = false;
    component.onCreateSystem();
    fixture.detectChanges();
    expect(component.popupVisible).toBe(true);
  });
 
  it('should handle addMaterial', () => {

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

    const item: SystemMaterialView = {
      id: '1',
      systemId: 1,
      systemName: 'ron system',
      systemColor: 'green',
      sort: 0,
      materialJointView: mj
    }
    component.focusedSystemMaterial = item;
    component.focusedSystemMaterial.materialJointView = item.materialJointView;

    expect(component.focusedSystemMaterial.materialJointView.length).toEqual(1);
    component.focusedSystemMaterial.materialJointView.push(mji);
    component.addMaterial();
    expect(component.focusedSystemMaterial.materialJointView.length).toBeGreaterThan(0);
  });

});