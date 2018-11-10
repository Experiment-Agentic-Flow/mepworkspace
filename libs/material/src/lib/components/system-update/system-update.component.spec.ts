import { Observable } from 'rxjs/internal/Observable';
import { Joint } from './../../models/joint.model';
import { Material } from './../../models/material.model';
import { MaterialJointView } from './../../models/materialjoint.model';
import { Configure } from '@hcworkspace/persist';
import { Joint } from '../../../../../persist/src/lib/material/models/joint.model';
import { Material } from '../../../../../persist/src/lib/material/models/material.model';
import { MaterialJointView } from '../../../../../persist/src/lib/material/models/materialjoint.model';
import { Configure } from './../../models/configure.model';
import { ColorselectorComponent } from './../colorselector/colorselector.component';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SystemUpdateComponent } from './system-update.component';
import { DevExtremeModule } from 'devextreme-angular';
import { CompletesystemmaterialComponent } from '../completesystemmaterial/completesystemmaterial.component';
import { RestSystemService } from '../../../../../persist/src/lib/material/services/rest-system.service';
import { DomSanitizer } from '@angular/platform-browser';
import { BehaviorSubject } from 'rxjs';

class MockRestServiceStub {
  public Materials: Material[];
  public isHovering: boolean;

  constructor() {
    this.Materials = new Array<Material>();
    const item: Material = {
      materialId: 0,
      materialName: 'copper',
      base64ImageMaterial: ''
    };
    this.Materials.push(item);
    this.isHovering = false;
  }

  getMaterials() : Observable<Material[]> {
    const materialList = new Array<Material>();
    const result = new BehaviorSubject(materialList);
    return result.asObservable();
  }

  getJoints() : Observable<Joint[]> {
    const jointist = new Array<Joint>();
    const result = new BehaviorSubject(jointist);
    return result.asObservable();
  }


}

describe('SystemUpdateComponent', () => {
  let component: SystemUpdateComponent;
  let fixture: ComponentFixture<SystemUpdateComponent>;

  const mockRestService = new MockRestServiceStub();



  const mj : MaterialJointView = {
    id: '',
    materialId: 1,
    materialName: 'putty',
    base64ImageMaterial: '',
    jointId: 1,
    jointName: 'glue',
    used: false
  };
  const mjList = new Array<MaterialJointView>();
  mjList.push(mj);

  let configuredSystem: Configure;
  configuredSystem = {
    id: '123',
    systemName: 'water',
    systemColor: 'blue',
    materialJointList: mjList,
    createdDate: null,
    modifiedDate: null,
    estimateid: '123',
    update: true 
  } 

  beforeEach(async(() => {


    TestBed.configureTestingModule({
      imports: [DevExtremeModule],
      declarations: [ 
        SystemUpdateComponent,
        ColorselectorComponent,
        CompletesystemmaterialComponent
       ],
       providers: [
         {provide: RestSystemService, useValue: mockRestService},
         {provide: DomSanitizer, useValue: {
           sanitize: () => 'safeString',
           bypassSecurityTrustUrl: () => 'safeString'
         }}
       ]
    }) 
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SystemUpdateComponent);
    component = fixture.componentInstance;
    // handle inputs
    component.configuredSystem = configuredSystem;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should save on submit', () => {
    let saved: Configure = configuredSystem;
    component.saveChanges.subscribe( (data: Configure) => {
      saved = data;
    });
    expect(saved.id).toEqual('123');
  });

  it('should emit on cancel', () => {
   
    let cancelled = false;
    component.cancelUpdate.subscribe( () => {
      cancelled = true;
    });
    const event = jasmine.createSpyObj('event', ['stopPropagation']);
    component.onCancel({event: event});
    fixture.detectChanges();
    expect(component.isHovering === false);
    expect(cancelled).toBe(true);
  });

  it('should select material', () => {
    const newMaterial : Material = {
      materialId: 0,
      materialName: 'copper',
      base64ImageMaterial: ''
    }
    component.onMaterialSelected(newMaterial, 0);
    fixture.detectChanges();
    expect(component.configuredSystem.materialJointList[0].materialName).toEqual('copper');
  });

  it('should select joint', () => {
    const newJoint : Joint = {
      jointId: 3,
      jointName: 'glue'
    };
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
    const expected = 0;
    component.onRemoveMaterialJointSelected(0);
    fixture.detectChanges();
    expect(component.configuredSystem.materialJointList.length).toEqual(expected);
  });


});
