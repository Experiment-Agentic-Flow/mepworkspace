import { Configure } from '@hcworkspace/persist';
import { MaterialJointView } from './../../models/materialjoint.model';
import { System } from './../../models/system.model';
import { Material } from './../../models/material.model';
import { Joint } from './../../models/joint.model';
import { Configure } from './../../models/configure.model';
import { MaterialJointView } from '../../../../../persist/src/lib/material/models/materialjoint.model';
import { System } from '../../../../../persist/src/lib/material/models/system.model';
import { Material } from '../../../../../persist/src/lib/material/models/material.model';
import { Joint } from '../../../../../persist/src/lib/material/models/joint.model';
import { CompletesystemmaterialComponent } from './../completesystemmaterial/completesystemmaterial.component';
import { ColorselectorComponent } from './../colorselector/colorselector.component';
import { SystemselectorComponent } from './../systemselector/systemselector.component';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SystemhostComponent } from './systemhost.component';
import { DevExtremeModule } from 'devextreme-angular';
import { RouterTestingModule } from '@angular/router/testing';
import { MockComponent } from 'ng-mocks';
import { RestSystemService } from '../../../../../persist/src/lib/material/services/rest-system.service';
import { SystemMaterialView } from '../../../../../persist/src/lib/material/models/systemmaterial.model';

class MockRestServiceStub {
  public Materials: Material[];
  public Joints: Joint[];
  public SystemMaterialList: SystemMaterialView[];

  constructor() {
    this.Materials = new Array<Material>();
    this.Joints = new Array<Joint>();
    this.SystemMaterialList = new Array<SystemMaterialView>();

    const mjview : MaterialJointView = {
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

    const sitem : SystemMaterialView = {
      id: '0',
      systemId: 0,
      systemName: 'cookies',
      systemColor: 'black',
      sort: 1,
      materialJointView : mjlist
    };

    this.SystemMaterialList.push(sitem);

    const item: Material = {
      materialId: 0,
      materialName: 'copper',
      base64ImageMaterial: ''
    };
    this.Materials.push(item);

    const joint: Joint  = {
      jointId: 1,
      jointName: 'glue'
    }
    this.Joints.push(joint);
  }
}

describe('SystemhostComponent', () => {
  let component: SystemhostComponent;
  let fixture: ComponentFixture<SystemhostComponent>;

  const mockRestService = new MockRestServiceStub();

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevExtremeModule,
        RouterTestingModule],
      declarations: [ 
        SystemhostComponent,
        MockComponent(SystemselectorComponent),
        MockComponent(ColorselectorComponent),
        MockComponent(CompletesystemmaterialComponent)
       ],
       providers: [
        {provide: RestSystemService, useValue: mockRestService}
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SystemhostComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load materials', () => {
    component.loadMaterials();
    fixture.detectChanges();
    expect(component.material.length).toBe(1);
  });

  it('should load joints', () => {
    component.loadJoints();
    fixture.detectChanges();
    expect(component.joint.length).toBe(1);
  });

  it('should emit on cancel', () => {
    let called = false;
    component.cancelSystemEdit.subscribe( () => {
      called = true;
    });
    component.onCancel();
    expect(called).toBe(true);
  });

  it('should select a system', () => {
    const system: System = {
      id: 0,
      name: 'cookies',
      color: 'black'
    };
    component.onSystemSelected(system);
    fixture.detectChanges();
    expect(component.systemSelected).toBe(true);
  });

  it('should select material', () => {
    const newMaterial : Material = {
      materialId: 0,
      materialName: 'copper',
      base64ImageMaterial: ''
    }
    let configured: Configure;

    configured = {
      id: null,
      systemName: null,
      systemColor: null,
      materialJointList: null,
      createdDate: null,
      modifiedDate: null,
      estimateid: null,
      update: false // used in app to indicate if this object is in update mode
    }
    configured.materialJointList =  mockRestService.SystemMaterialList[0].materialJointView;
    component.configuredSystem = configured;

    component.onMaterialSelected(newMaterial, 0);
    fixture.detectChanges();
    expect(component.configuredSystem.materialJointList[0].materialName).toEqual('copper');
  });

  it('should select joint', () => {
    const newJoint : Joint = {
      jointId: 3,
      jointName: 'glue'
    };

    let configured: Configure;

    configured = {
      id: null,
      systemName: null,
      systemColor: null,
      materialJointList: null,
      createdDate: null,
      modifiedDate: null,
      estimateid: null,
      update: false // used in app to indicate if this object is in update mode
    }
    configured.materialJointList =  mockRestService.SystemMaterialList[0].materialJointView;
    component.configuredSystem = configured;

    component.onJointSelected(newJoint, 0);
    fixture.detectChanges();
    expect(component.configuredSystem.materialJointList[0].jointName).toEqual('glue');
  });

  it('should change color', () => {
    component.onColorChange('yellow');
    fixture.detectChanges();
    expect(component.configuredSystem.systemColor).toEqual('yellow');
  });

  it('should remove the material', () => {
    let configured: Configure;

    configured = {
      id: null,
      systemName: null,
      systemColor: null,
      materialJointList: null,
      createdDate: null,
      modifiedDate: null,
      estimateid: null,
      update: false // used in app to indicate if this object is in update mode
    }
    configured.materialJointList =  mockRestService.SystemMaterialList[0].materialJointView;
    component.configuredSystem = configured;

    const expected = 0;
    component.onRemoveMaterialJointSelected(0);
    fixture.detectChanges();
    expect(component.configuredSystem.materialJointList.length).toEqual(expected);
  });

  it('should emit on save', () => {
    let called = false;
    component.saveConfiguredSystem.subscribe( () => {
      called = true;
    });
    component.onFormSubmit(null);
    expect(called).toBe(true);
  });



});
