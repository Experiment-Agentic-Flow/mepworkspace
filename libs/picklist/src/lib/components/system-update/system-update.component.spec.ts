import { Observable } from 'rxjs/internal/Observable';
import { Joint, ConfigureMaterialView, MaterialViewModel, InstallType } from '@hcworkspace/persist';
import { Material } from '@hcworkspace/persist';
import { MaterialJointView } from '@hcworkspace/persist';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SystemUpdateComponent } from './system-update.component';
import { DevExtremeModule } from 'devextreme-angular';
import { RestSystemService } from '@hcworkspace/persist';
import { DomSanitizer } from '@angular/platform-browser';
import { BehaviorSubject } from 'rxjs';
import { Component, Input } from '@angular/core';

@Component({ selector: 'mep-materialinstall', template: '' })
class MepMaterialInstallTestDoubleComponent {
  @Input() materialInstallList;
  @Input() selectedMaterial; 
  @Input() selectedInstall; 
}

@Component({ selector: 'mep-colorselector', template: '' })
class MepColorSelectorTestDoubleComponent {
  @Input() systemColor;
}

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

  let configuredMaterial: ConfigureMaterialView;
  configuredMaterial = {
    id: '123',
    systemName: 'water',
    systemColor: 'blue',
    materialJointList: mjList,
    createdDate: null,
    modifiedDate: null,
    estimateid: '123',
    update: true ,
    context: 'TENANT'
  } 

  beforeEach(async(() => {


    TestBed.configureTestingModule({
      imports: [DevExtremeModule],
      declarations: [ 
        SystemUpdateComponent,
        MepMaterialInstallTestDoubleComponent,
        MepColorSelectorTestDoubleComponent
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
    component.configuredMaterial = configuredMaterial;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should save on submit', () => {
    let saved: ConfigureMaterialView = configuredMaterial;
    component.saveChanges.subscribe( (data: ConfigureMaterialView) => {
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
    const newMaterial : MaterialViewModel = {
      unitsOriginID: 0,
       unitsName: '',
      materialID: 0,
      materialName: 'copper',
      installTypes: null
     // base64ImageMaterial: ''
    }
    component.onMaterialSelected(newMaterial, 0);
    fixture.detectChanges();
    expect(component.configuredMaterial.materialJointList[0].materialName).toEqual('copper');
  });

  it('should select joint', () => {
    const newJoint : InstallType = {
      installTypeID: 3,
      installType: 'glue' 
    };
    component.onJointSelected(newJoint, 0);
    fixture.detectChanges();
    expect(component.configuredMaterial.materialJointList[0].jointName).toEqual('glue');
  });

  it('should change color', () => {
    component.onColorChange('yellow');
    fixture.detectChanges();
    expect(component.configuredMaterial.systemColor).toEqual('yellow');
  });

  it('should remove the material', () => {
    const expected = 0;
    component.onRemoveMaterialJointSelected(0);
    fixture.detectChanges();
    expect(component.configuredMaterial.materialJointList.length).toEqual(expected);
  });


});
