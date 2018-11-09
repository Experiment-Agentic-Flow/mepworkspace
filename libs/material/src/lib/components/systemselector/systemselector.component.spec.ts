import { SystemMaterialView } from '../../../../../persist/src/lib/material/models/systemmaterial.model';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SystemselectorComponent } from './systemselector.component';
import { NgSelectComponent } from '@ng-select/ng-select';
import { MockComponent } from 'ng-mocks';
import { FormsModule } from '@angular/forms';
import { RestSystemService } from '../../../../../persist/src/lib/material/services/rest-system.service';
import { MaterialJointView } from '../../../../../persist/src/lib/material/models/materialjoint.model';

 class MockRestServiceStub {
  public SystemMaterialList: SystemMaterialView[];

  constructor() {
    this.SystemMaterialList = new Array<SystemMaterialView>();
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

    const list = new Array<SystemMaterialView>();

    const item: SystemMaterialView = {
      id: '1',
      systemId: 1,
      systemName: 'beer supply',
      systemColor: 'red',
      sort: 0,
      materialJointView: mj
    }
    list.push(item);


    this.SystemMaterialList = list;
  }
 }


describe('SystemselectorComponent', () => {
  let component: SystemselectorComponent;
  let fixture: ComponentFixture<SystemselectorComponent>;

  const mockRestService = new MockRestServiceStub();

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [FormsModule],
      declarations: [
        SystemselectorComponent,
        MockComponent(NgSelectComponent)
      ],
      providers: [
        { provide: RestSystemService, useValue: mockRestService }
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

  it('should load materials', () => {
    component.loadSystemMaterials();
    fixture.detectChanges();
    expect(component.systems.length).toBeGreaterThan(0);
  });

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
  })
});
