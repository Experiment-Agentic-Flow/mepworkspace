import { ColorselectorComponent } from '@hcworkspace/material';
import { ConfigureMaterialView, ContextSetting, SystemSetupViewModel, PickListSetupViewModel } from '@hcworkspace/persist';
import { SystemselectorComponent } from './../systemselector/systemselector.component';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SystemhostComponent } from './systemhost.component';
import { DevExtremeModule } from 'devextreme-angular';
import { RouterTestingModule } from '@angular/router/testing';
import { MockComponent } from 'ng-mocks';
import { RestSystemService } from '@hcworkspace/persist';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { PicklisteditComponent } from '../picklistedit/picklistsedit.component';
class MockRestServiceStub {
 
  public ConfigureMaterialList: ConfigureMaterialView[];

  constructor() {
 
    // this.ConfigureMaterialList = new Array<ConfigureMaterialView>();

    // const mjview: MaterialJointView = {
    //   id: '0',
    //   materialId: 0,
    //   materialName: 'cookie',
    //   base64ImageMaterial: '',
    //   jointId: 0,
    //   jointName: 'filing',
    //   used: false
    // };

    // const mjlist = new Array<MaterialJointView>();
    // mjlist.push(mjview);

    // const sitem: ConfigureMaterialView = {
    //   id: '0',
    //   estimateid: '1',
    //   context: 'SEED',
    //   systemName: 'cookies',
    //   systemColor: 'black',
    //   materialJointList: mjlist,
    //   createdDate: '1/1/2020',
    //   modifiedDate: '1/1/2020',
    //   update: false
    // }

    // this.ConfigureMaterialList.push(sitem);

    // const item: Material = {
    //   materialId: 0,
    //   materialName: 'copper',
    //   base64ImageMaterial: ''
    // };
    // this.Materials.push(item);

    // const joint: Joint = {
    //   jointId: 1,
    //   jointName: 'glue'
    // }
    // this.Joints.push(joint);
  }
}

describe('SystemhostComponent', () => {
  let component: SystemhostComponent;
  let fixture: ComponentFixture<SystemhostComponent>;


  const mockRestService = new MockRestServiceStub();

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevExtremeModule, HttpClientTestingModule,
        RouterTestingModule],
      declarations: [
        SystemhostComponent,
        // MockSystemSeletorComponent,
        MockComponent(SystemselectorComponent),
        MockComponent(ColorselectorComponent),
        MockComponent(PicklisteditComponent)
      ],
      providers: [
        { provide: RestSystemService, useValue: mockRestService }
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

  // it('should load materials', () => {
  //   component.loadMaterialInstall();
  //   fixture.detectChanges();
  //   expect(component.materialInstall.length).toBe(1);
  // });



  it('should emit on cancel', () => {
    let called = false;
    component.cancelSystemEdit.subscribe(() => {
      called = true;
    });
    component.onCancel();
    expect(called).toBe(true);
  });

  it('should select a system', () => {
    const system: SystemSetupViewModel = {
      id: '0',
      context: ContextSetting.Estimate,
      estimateId: null,
      name: null,
      color: 'black',
      uom: null,
      createdDate: null,
      modifiedDate: null,
      delete: false,
      pickLists: null,
      update: false, // used in app to indicate if this object is in update mode
      jobItem: false 
    };
    component.onSystemSelected(system);
    fixture.detectChanges();
    expect(component.systemSelected).toBe(true);
  });

  // it('should select material', () => {
  //   const newMaterial : MaterialViewModel = {
  //     unitsOriginID: 0,
  //      unitsName: '',
  //     materialID: 0,
  //     materialName: 'copper',
  //     installTypes: null
  //    // base64ImageMaterial: ''
  //   }
  //   let configured: ConfigureMaterialView;

  //   configured = {
  //     id: null,
  //     systemName: null,
  //     systemColor: null,
  //     materialJointList: null,
  //     createdDate: null,
  //     modifiedDate: null,
  //     estimateid: null,
  //     context: null,
  //     update: false // used in app to indicate if this object is in update mode
  //   }
  //   configured.materialJointList =  mockRestService.ConfigureMaterialList[0].materialJointList;
  //   component.configuredMaterialSystem = configured;

  //   component.onMaterialSelected(newMaterial, 0);
  //   fixture.detectChanges();
  //   expect(component.configuredMaterialSystem.materialJointList[0].materialName).toEqual('copper');
  // });

  // it('should select joint', () => {
  //   const newJoint : InstallType = {
  //     installTypeID: 3,
  //     installType: 'glue' 
  //   };

  //   let configured: ConfigureMaterialView;

  //   configured = {
  //     id: null,
  //     systemName: null,
  //     systemColor: null,
  //     materialJointList: null,
  //     createdDate: null,
  //     modifiedDate: null,
  //     estimateid: null,
  //     context: null,
  //     update: false // used in app to indicate if this object is in update mode
  //   }
  //   configured.materialJointList =  mockRestService.ConfigureMaterialList[0].materialJointList;
  //   component.configuredMaterialSystem = configured;

  //   component.onJointSelected(newJoint, 0);
  //   fixture.detectChanges();
  //   expect(component.configuredMaterialSystem.materialJointList[0].jointName).toEqual('glue');
  // });

  it('should change color', () => {
    component.onColorChange('yellow');
    fixture.detectChanges();
    expect(component.systemSetupViewModel.color).toEqual('yellow');
  });

  it('should remove the material', () => {
    let configuredMaterial: PickListSetupViewModel;

    configuredMaterial = {
      id: '123',
      context: ContextSetting.Estimate,
      name: null,
      used: false,
      imageBase64: null,
      estimateId: null,
      createdDate: null,
      modifiedDate: null,
      jobItem: false
    }
    //configuredMaterial.materialJointList = mockRestService.ConfigureMaterialList[0].materialJointList;
    //component.configuredMaterialSystem = configuredMaterial;

    const expected = 0;
    component.removeSystem();
    fixture.detectChanges();
    //component.configuredMaterialSystem = configuredMaterial;
    //expect(component.configuredMaterialSystem.materialJointList.length).toEqual(expected);
  });

  it('should emit on save', () => {
    let called = false;
    component.saveSystem.subscribe(() => {
      called = true;
    });
    component.onFormSubmit(null);
    expect(called).toBe(true);
  });

});
