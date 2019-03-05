import { Observable } from 'rxjs/internal/Observable';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SystemUpdateComponent } from './system-update.component';
import { DevExtremeModule } from 'devextreme-angular';
import { ContextSetting, PickListSetupViewModel, SystemSetupViewModel } from '@hcworkspace/persist';
import { DomSanitizer } from '@angular/platform-browser';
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

@Component({ selector: 'mep-picklistedit', template: '' })
class MeppicklisteditDoubleComponent {
  @Input() tenantPicklistsForEstimate;
  @Input() selectedPicklistId;
  @Input() used;
  @Input() beforeSavingPicklist;
}


@Component({ selector: 'mep-picklisteditjobitem', template: '' })
class MeppicklisteditJobItemDoubleComponent {
  @Input() picklistsForEstimate;
  @Input() selectedSystem;
}


// class MockRestServiceStub {
//   public Materials: Material[];
//   public isHovering: boolean;

//   constructor() {
//     this.Materials = new Array<Material>();
//     const item: Material = {
//       materialId: 0,
//       materialName: 'copper',
//       base64ImageMaterial: ''
//     };
//     this.Materials.push(item);
//     this.isHovering = false;
//   }

//   getMaterials() : Observable<Material[]> {
//     const materialList = new Array<Material>();
//     const result = new BehaviorSubject(materialList);
//     return result.asObservable();
//   }

//   getJoints() : Observable<Joint[]> {
//     const jointist = new Array<Joint>();
//     const result = new BehaviorSubject(jointist);
//     return result.asObservable();
//   }


//}

describe('SystemUpdateComponent', () => {
  let component: SystemUpdateComponent;
  let fixture: ComponentFixture<SystemUpdateComponent>;


  //const mockRestService = new MockRestServiceStub();



  // const mj : MaterialJointView = {
  //   id: '',
  //   materialId: 1,
  //   materialName: 'putty',
  //   base64ImageMaterial: '',
  //   jointId: 1,
  //   jointName: 'glue',
  //   used: false
  // };
  // const mjList = new Array<MaterialJointView>();
  // mjList.push(mj);

  // let configuredMaterial: ConfigureMaterialView;
  // configuredMaterial = {
  //   id: '123',
  //   systemName: 'water',
  //   systemColor: 'blue',
  //   materialJointList: mjList,
  //   createdDate: null,
  //   modifiedDate: null,
  //   estimateid: '123',
  //   update: true ,
  //   context: 'TENANT'
  // } 

  beforeEach(async(() => {


    TestBed.configureTestingModule({
      imports: [DevExtremeModule],
      declarations: [
        SystemUpdateComponent,
        MepMaterialInstallTestDoubleComponent,
        MepColorSelectorTestDoubleComponent,
        MeppicklisteditDoubleComponent,
        MeppicklisteditJobItemDoubleComponent
      ],
      providers: [
        // {provide: RestSystemService, useValue: mockRestService},
        {
          provide: DomSanitizer, useValue: {
            sanitize: () => 'safeString',
            bypassSecurityTrustUrl: () => 'safeString'
          }
        }
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SystemUpdateComponent);
    component = fixture.componentInstance;
    // handle inputs
    component.isUpdate = false;
    component.systemForEstimate = {
      id: '123',
      context: ContextSetting.Estimate,
      estimateId: null,
      name: null,
      color: null,
      uom: null,
      createdDate: null,
      modifiedDate: null,
      delete: false,
      pickLists: [{
        id: '123',
        context: ContextSetting.Estimate,
        name: 'copper',
        used: false,
        imageBase64: null,
        estimateId: null,
        createdDate: null,
        modifiedDate: null,
        jobItem: false
      }],
      update: false, // used in app to indicate if this object is in update mode
      jobItem: false
    }


    const tenantPicklistsForEstimateVar = new Observable<PickListSetupViewModel[]>();
    component.tenantPicklistsForEstimate = tenantPicklistsForEstimateVar;
    component.beforeSavingSystem = (systemName: string, id: string) => false;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should save on submit', () => {
    let saved: SystemSetupViewModel = component.systemForEstimate;
    component.saveChanges.subscribe((data: SystemSetupViewModel) => {
      saved = data;
    });
    expect(saved.id).toEqual('123');
  });

  it('should emit on cancel', () => {

    let cancelled = false;
    component.cancelUpdate.subscribe(() => {
      cancelled = true;
    });
    const event = jasmine.createSpyObj('event', ['stopPropagation']);
    component.onCancel({ event: event });
    fixture.detectChanges();
    expect(component.isHovering === false);
    expect(cancelled).toBe(true);
  });


  it('should select picklist', () => {
    const newPicklist: PickListSetupViewModel = {
      id: '123',
      context: ContextSetting.Estimate,
      name: 'iron',
      used: null,
      imageBase64: null,
      estimateId: null,
      createdDate: null,
      modifiedDate: null,
      jobItem: false
    }
    component.systemForEstimate.pickLists.push(newPicklist);
    component.onPicklistSelectedChanged(newPicklist, 0);
    fixture.detectChanges();
    expect(component.systemForEstimate.pickLists[1].name).toEqual('iron');
  });



  it('should change color', () => {
    component.onColorChange('yellow');
    fixture.detectChanges();
    expect(component.systemForEstimate.color).toEqual('yellow');
  });

  it('should remove the material', () => {
    const expected = 0;
    component.onRemovePicklistSelected(0);
    fixture.detectChanges();
    expect(component.systemForEstimate.pickLists.length).toEqual(expected);
  });


});
