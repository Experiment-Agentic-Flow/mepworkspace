import { SystemMaterialView } from './../../models/systemmaterial.model';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SystemselectorComponent } from './systemselector.component';
import { NgSelectComponent } from '@ng-select/ng-select';
import { MockComponent } from 'ng-mocks';
import { FormsModule } from '@angular/forms';
import { RestSystemService } from '../../services/rest-system.service';
import { MaterialJointView } from '../../models/materialJoint.model';

 class MockRestServiceStub {
  public SystemMaterialList: SystemMaterialView[];

  constructor() {
    this.SystemMaterialList = new Array<SystemMaterialView>();
  }
  // constructor() {
  //   const mj = new Array<MaterialJointView>();
  //   const mji: MaterialJointView = {
  //     id: '1',
  //     materialId: 1,
  //     materialName: 'copper',
  //     base64ImageMaterial: 'string',
  //     jointId: 1,
  //     jointName: 'buttweld'
  //   }
  //   mj.push(mji);

  //   const list = new Array<SystemMaterialView>();

  //   const item: SystemMaterialView = {
  //     id: '1',
  //     systemId: 1,
  //     systemName: 'beer supply',
  //     systemColor: 'red',
  //     sort: 0,
  //     materialJointView: mj
  //   }
  //   list.push(item);


  //   this.SystemMaterialList = list;
  // }
 }


describe('SystemselectorComponent', () => {
  let component: SystemselectorComponent;
  let fixture: ComponentFixture<SystemselectorComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [FormsModule],
      declarations: [
        SystemselectorComponent,
        MockComponent(NgSelectComponent)
      ],
      providers: [
        { provide: RestSystemService, useClass: MockRestServiceStub }
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SystemselectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
