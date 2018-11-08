import { Configure } from './../../models/configure.model';
import { Joint } from '../../../../../persist/src/lib/material/models/joint.model';
import { Material } from '../../../../../persist/src/lib/material/models/material.model';
import { RestConfigureService } from './../../services/rest-configure.service';
import { RestSystemService } from '../../../../../persist/src/lib/material/services/rest-system.service';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { MockComponent } from 'ng-mocks';
import { MaterialComponent } from './material.component';
import { SystemComponent } from '../../components/system/system.component';
import { of } from 'rxjs';
import { SystemMaterialView } from '../../../../../persist/src/lib/material/models/systemmaterial.model';
import { MaterialJointView } from '../../../../../persist/src/lib/material/models/materialjoint.model';


describe('MaterialComponent', () => {
  let component: MaterialComponent;
  let fixture: ComponentFixture<MaterialComponent>;

  beforeEach(async(() => {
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

    const systemMaterialList = new Array<SystemMaterialView>();

    const item: SystemMaterialView = {
      id: '1',
      systemId: 1,
      systemName: 'beer supply',
      systemColor: 'red',
      sort: 0,
      materialJointView: mj
    }
    systemMaterialList.push(item);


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

      mockRestService.getSystemMaterials.and.returnValue( of (systemMaterialList));
      mockRestService.getMaterials.and.returnValue( of ( materials ) );
      mockRestService.getJoints.and.returnValue( of ( joints ))

    const mockConfigService = jasmine.createSpyObj('RestConfigureService', ['getConfigures']);

    const configsList = new Array<Configure>();

    mockConfigService.getConfigures.and.returnValue( of ( configsList ));

    TestBed.configureTestingModule({
      declarations: [ 
        MaterialComponent,
        MockComponent(SystemComponent)
       ],
       providers: [
         {provide: RestSystemService, useValue: mockRestService},
         {provide: RestConfigureService, useValue: mockConfigService}
       ]

    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MaterialComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
