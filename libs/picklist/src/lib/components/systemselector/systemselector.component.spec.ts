import { DxPopupModule, DxFormModule, DxFormComponent } from 'devextreme-angular';
import { ConfigureMaterialView, ContextSetting } from '@hcworkspace/persist';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SystemselectorComponent } from './systemselector.component';
import { NgSelectComponent } from '@ng-select/ng-select';
import { MockComponent } from 'ng-mocks';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RestSystemService } from '@hcworkspace/persist';
import { MaterialJointView } from '@hcworkspace/persist';
import { RouterTestingModule } from '@angular/router/testing';

 class MockRestServiceStub {
  public ConfigureMaterialList: ConfigureMaterialView[];

  constructor() {
  //   this.ConfigureMaterialList = new Array<ConfigureMaterialView>();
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

  //   const list = new Array<ConfigureMaterialView>();

  //   const item: ConfigureMaterialView = {
  //     id: 'abc',
  //     systemName: 'b',
  //     systemColor: 'red',
  //     materialJointList: mj,
  //     createdDate: '',
  //     modifiedDate: '',
  //     estimateid: '',
  //     context: '',
  //     update: false
  //   };
  //   list.push(item);


  //   this.ConfigureMaterialList = list;
   }
 }

describe('SystemselectorComponent', () => {
  let component: SystemselectorComponent;
  let fixture: ComponentFixture<SystemselectorComponent>;

  const mockRestService = new MockRestServiceStub();

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [FormsModule, ReactiveFormsModule, RouterTestingModule, DxPopupModule, DxFormModule],
      declarations: [
        SystemselectorComponent,
        MockComponent(NgSelectComponent)
      ],
      providers: [
        { provide: RestSystemService, useValue: mockRestService }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SystemselectorComponent);
    component = fixture.componentInstance;
    component.tenantSystems = [{
      id: '123',
      context: ContextSetting.Estimate,
      estimateId: null,
      name: null,
      color: null,
      uom: null,
      createdDate: null,
      modifiedDate: null,
      delete: false,
      pickLists: null,
      update: false, // used in app to indicate if this object is in update mode
      jobItem: false
    }]
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // it('should load materials', () => {
  //   component.loadSystemMaterials();
  //   fixture.detectChanges();
  //   expect(component.systems.length).toBeGreaterThan(0);
  // });

  it('should emit on change', () => {
    let called = false;
    component.systemSelected.subscribe( x => {
      called = true;
    });
    component.onChange('cookies');
    expect(called).toBe(true);
  });

  it('should set system name on search', () => {
    component.onSearch('cookies');
    fixture.detectChanges();
    expect(component.newSystemName).toEqual('cookies');
  });

  it('should hide the popup on cancel', () => {
    component.form = <any>{ instance: { resetValues() {} } };
    component.onCancel();
    fixture.detectChanges();
    expect(component.popupVisible).toBeFalsy();
  });

  it('if the form submit it must emit', () => {
    let called = false;
    component.newSystem = {name: 'cookies'};
    component.form = <any>{ instance: { resetValues() {} } };

    component.systemSelected.subscribe(x => {
      called = true;
      expect(called).toBe(true);
    });
    component.onFormSubmit();
    
  });


});
