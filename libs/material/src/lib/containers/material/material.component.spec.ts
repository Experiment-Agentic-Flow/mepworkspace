import { ConfigureMaterialView, ConfigureMaterialFacade, EstimatesFacade, PersistConfigService, EnvironmentEnum, } from '@hcworkspace/persist';
import { Joint } from '@hcworkspace/persist';
import { Material } from '@hcworkspace/persist';
import { RestSystemService } from '@hcworkspace/persist';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { MaterialComponent } from './material.component';
import { of } from 'rxjs';
import { MaterialJointView } from '@hcworkspace/persist';
import { Router } from '@angular/router';
import { SystemhostlistComponent } from '../../components/systemhostlist/systemhostlist.component';
import { SystemhostComponent } from '../../components/systemhost/systemhost.component';
import { DevExtremeModule } from 'devextreme-angular';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

// IMPORTANT DEV NOTE regarding testing of the ng-select component...
// This component is NOT jasmine friendly.  To test any mep component with ng-select within it's DOM tree 
// we've had to use the MockComponent found in the ng-mocks package.  We've on occasion witnessed the MockComponent
// failing to generate a mock instance and complain of EOF and assorted syntax violations.  The remedy for this 
// problem was to update to the latest version of ng-mocks.
//
// https://github.com/ike18t/ng-mocks
// https://github.com/ng-select/ng-select
//

class RouterStub {
  navigate(params) { }
}

describe('MaterialComponent', () => {
  let subject: MaterialComponent;
  let fixture: ComponentFixture<MaterialComponent>;
  //const mockConfigService = jasmine.createSpyObj('ConfigureMaterialFacade', ['loadAll', 'createConfigure', 'deleteConfigure', 'editConfigure']);
 // const mockEstimatesFacade = new MockEstimateFacadeStub();
   const configuredMaterials = new Array<ConfigureMaterialView>();
  let configureMaterialFacadeStub: ConfigureMaterialFacade;
  let estimateFacadeStub: EstimatesFacade;
  beforeEach(async(() => {

    configureMaterialFacadeStub = <any> {
      allConfigure$: of([]),
      configureCount$: of([]),
      loaded$: of([]),
      loadAll() { },
      createConfigure() {},
      deleteConfigure() {},
      editConfigure() {},
      loadAllConfigureItemByContext() {},
      loadAllConfigureMaterialByContext() {},
      loadedConfigureMaterialsByContext$: of([]),
      allConfigureMaterialContext$: of([]) ,
      loadedConfigureMaterialByEstimate$: of([]),
      allConfigureMaterialByEstimate$: of([]),
      loadedConfigureItemsByContext$: of([]),
      allConfigureItemContext$: of([]),
      editConfigureMaterial() {},
      createConfigureMaterial() {},
      deleteConfigureMaterial() {},
      loadAllConfigureMaterialByEstimate() {},
      reloadConfigureMaterialForEstimate() {}
    };

    estimateFacadeStub = <any> {
      selectedEstimates$: of([]) 
    };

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

    const configureMaterialList = new Array<ConfigureMaterialView>();

    const item: ConfigureMaterialView = {
      id: null,
      systemName: 'b',
      systemColor: 'red',
      materialJointList: mj,
      createdDate: '',
      modifiedDate: '',
      estimateid: '',
      context: '',
      update: false
    };
    configureMaterialList.push(item);


    const mockRestService = jasmine.createSpyObj('RestSystemService',
      [
        'getSystemMaterials',
        'initSystemMaterials',
        'getMaterials',
        'initMaterials',
        'getJoints',
        'initJoints'
      ]);
   
    const materials = new Array<Material>();
    const mat: Material = {
      materialId: 1,
      materialName: 'copper',
      base64ImageMaterial: 'string'
    };
    materials.push(mat);

    const joints = new Array<Joint>();
    const joint: Joint = {
      jointId: 1,
      jointName: 'butweld'
    }
    joints.push(joint);

    mockRestService.getSystemMaterials.and.returnValue(of(configureMaterialList));
    mockRestService.getMaterials.and.returnValue(of(materials));
    mockRestService.getJoints.and.returnValue(of(joints))


    // const configsList = new Array<Configure>();
    // const configsList = Observable<Configure[]>;
    // mockConfigService.getConfigureMaterials.and.returnValue( of ( configsList ));

    TestBed.configureTestingModule({
      imports: [
        DevExtremeModule,
        RouterTestingModule,
        HttpClientTestingModule,
      ],
      providers: [
        { provide: Router, useClass: RouterStub },
        { provide: PersistConfigService, useValue: {} },
        { provide: RestSystemService, useValue: mockRestService },
        { provide: ConfigureMaterialFacade, useFactory: () => configureMaterialFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimateFacadeStub },
      ],
      declarations: [
        MaterialComponent,
        SystemhostComponent,
        SystemhostlistComponent
      ]
    }).overrideComponent(SystemhostComponent, {
      set: {
        selector: 'mep-systemhost',
        template: `<p>System host component</p>`
      }
    })
      .overrideComponent(SystemhostlistComponent, {
        set: {
          selector: 'mep-systemhostlist',
          template: `<p>System host list component</p>`
        }
      })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MaterialComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(subject).toBeTruthy();
  });

  // it('should be disabled -- begin takoff button', () => {
  //   const targetDe = fixture.debugElement.query(By.css('#btnBeginTakeoff'));
  //   const targetEl = targetDe.nativeElement;
  //   // const result =  targetEl.getAttribute('disabled');
  //   // expect(result).toEqual(true);
  // });


  it('should save system material', () => {
    const item: ConfigureMaterialView = {
      id: null,
      systemName: 'b',
      systemColor: 'red',
      materialJointList: [],
      createdDate: '',
      modifiedDate: '',
      estimateid: '',
      context: '',
      update: false
    };
    const createConfigureSpy = spyOn(configureMaterialFacadeStub, 'createConfigureMaterial').and.callThrough();
    subject.onSaveSystemMaterial(item);
    expect(createConfigureSpy).toHaveBeenCalled();
  });


  it('should add a system', () => {
    subject.addSystem();
  });

  it('it should cancel new system', () => {
    subject.onCancelNewSystem();
  });



  it('it should save a new system', () => {
    const item: ConfigureMaterialView = {
      id: null,
      systemName: 'b',
      systemColor: 'red',
      materialJointList: [],
      createdDate: '',
      modifiedDate: '',
      estimateid: '',
      context: '',
      update: false
    };

    const createConfigureSpy = spyOn(configureMaterialFacadeStub, 'createConfigureMaterial').and.callThrough();
    subject.onSaveNewSystem(item);
    expect(createConfigureSpy).toHaveBeenCalled();
   
  });


  it('should delete the system', () => {
    const deleteConfigureSpy = spyOn(configureMaterialFacadeStub, 'deleteConfigureMaterial').and.callThrough();
    const testfixture = TestBed.createComponent(MaterialComponent);
    subject = testfixture.componentInstance;
    testfixture.detectChanges();
    subject.onDeleteSystemMaterial('a');
    expect(deleteConfigureSpy).toHaveBeenCalled();
  });

  // it('should enable takeoff button', () => {
  //   const item: Configure = {
  //     id: 'a',
  //     systemName: 'b',
  //     systemColor: 'red',
  //     materialJointList: [],
  //     createdDate: '',
  //     modifiedDate: '',
  //     estimateid: '',
  //     update: false
  //   };
  //   configureMaterialFacadeStub.createConfigureMaterial(item);

  // });


});