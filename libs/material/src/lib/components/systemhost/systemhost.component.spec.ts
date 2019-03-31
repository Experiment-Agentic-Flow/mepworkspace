import { ConfigureMaterialView, MaterialViewModel, InstallType } from '@hcworkspace/persist';
import { MaterialJointView } from '@hcworkspace/persist';
import { System } from '@hcworkspace/persist';
import { Material } from '@hcworkspace/persist';
import { Joint } from '@hcworkspace/persist';
import { CompletesystemmaterialComponent } from './../completesystemmaterial/completesystemmaterial.component';
import { ColorselectorComponent } from './../colorselector/colorselector.component';
import { SystemselectorComponent } from './../systemselector/systemselector.component';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SystemhostComponent } from './systemhost.component';
import { RouterTestingModule } from '@angular/router/testing';
import { MockComponent } from 'ng-mocks';
import { RestSystemService } from '@hcworkspace/persist';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Component, Input } from '@angular/core';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { of } from 'rxjs';
import { Store } from '@ngrx/store';

@Component({ selector: 'mep-materialinstall', template: '' })
class MepMaterialInstallTestDoubleComponent {
  @Input() materialInstallList;
  @Input() selectedMaterial;
  @Input() selectedInstall;
}

class MockRestServiceStub {
  public Materials: Material[];
  public Joints: Joint[];
  public ConfigureMaterialList: ConfigureMaterialView[];

  constructor() {
    this.Materials = new Array<Material>();
    this.Joints = new Array<Joint>();
    this.ConfigureMaterialList = new Array<ConfigureMaterialView>();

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
        }

    this.ConfigureMaterialList.push(sitem);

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
      imports: [
        HttpClientTestingModule,
        RouterTestingModule,
        DevextremeTestDoublesModule],
      declarations: [
        SystemhostComponent,
        MepMaterialInstallTestDoubleComponent,
        MockComponent(SystemselectorComponent),
        MockComponent(ColorselectorComponent),
        MockComponent(CompletesystemmaterialComponent)
       ],
       providers: [
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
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
    component.loadMaterialInstall();
    fixture.detectChanges();
    // UT FIX TODO - Fix this
    //expect(component.materialInstall.length).toBe(1);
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
      id: "0",
      name: 'cookies',
      color: 'black',
      context: null
    };
    component.onSystemSelected(system);
    fixture.detectChanges();
    expect(component.systemSelected).toBe(true);
  });

  it('should select material', () => {
    const newMaterial : MaterialViewModel = {
      unitsOriginID: 0,
       unitsName: '',
      materialID: 0,
      materialName: 'copper',
      installTypes: null
     // base64ImageMaterial: ''
    }
    let configured: ConfigureMaterialView;

    configured = {
      id: null,
      systemName: null,
      systemColor: null,
      materialJointList: null,
      createdDate: null,
      modifiedDate: null,
      estimateid: null,
      context: null,
      update: false // used in app to indicate if this object is in update mode
    }
    configured.materialJointList =  mockRestService.ConfigureMaterialList[0].materialJointList;
    component.configuredMaterialSystem = configured;

    component.onMaterialSelected(newMaterial, 0);
    fixture.detectChanges();
    expect(component.configuredMaterialSystem.materialJointList[0].materialName).toEqual('copper');
  });

  it('should select joint', () => {
    const newJoint : InstallType = {
      installTypeID: 3,
      installType: 'glue'
    };

    let configured: ConfigureMaterialView;

    configured = {
      id: null,
      systemName: null,
      systemColor: null,
      materialJointList: null,
      createdDate: null,
      modifiedDate: null,
      estimateid: null,
      context: null,
      update: false // used in app to indicate if this object is in update mode
    }
    configured.materialJointList =  mockRestService.ConfigureMaterialList[0].materialJointList;
    component.configuredMaterialSystem = configured;

    component.onJointSelected(newJoint, 0);
    fixture.detectChanges();
    expect(component.configuredMaterialSystem.materialJointList[0].jointName).toEqual('glue');
  });

  it('should change color', () => {
    component.onColorChange('yellow');
    fixture.detectChanges();
    expect(component.configuredMaterialSystem.systemColor).toEqual('yellow');
  });

  it('should remove the material', () => {
    let configuredMaterial: ConfigureMaterialView;

    configuredMaterial = {
      id: null,
      systemName: null,
      systemColor: null,
      materialJointList: null,
      createdDate: null,
      modifiedDate: null,
      estimateid: null,
      context: null,
      update: false // used in app to indicate if this object is in update mode
    }
    configuredMaterial.materialJointList =  mockRestService.ConfigureMaterialList[0].materialJointList;
    component.configuredMaterialSystem = configuredMaterial;

    const expected = 0;
    component.onRemoveMaterialJointSelected(0);
    fixture.detectChanges();
    component.configuredMaterialSystem = configuredMaterial;
    expect(component.configuredMaterialSystem.materialJointList.length).toEqual(expected);
  });

  it('should emit on save', () => {
    let called = false;
    component.saveConfiguredMaterial.subscribe( () => {
      called = true;
    });
    component.onFormSubmit(null);
    expect(called).toBe(true);
  });

});
