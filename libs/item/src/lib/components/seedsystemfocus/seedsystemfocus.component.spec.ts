import { ColorselectorComponent, CompletesystemmaterialComponent, MaterialinstallComponent } from '@hcworkspace/material';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SeedsystemfocusComponent } from './seedsystemfocus.component';
import { DevExtremeModule } from 'devextreme-angular';
import { FittingComponent } from '../fitting/fitting.component';
import { MockComponent } from 'ng-mocks';
import { Material, Joint, ConfigureMaterialView, MaterialJointView, RestSystemService } from '@hcworkspace/persist';
import { Component, Input } from '@angular/core';

@Component({ selector: 'mep-materialinstall', template: ''})
class MepMaterialOnstallTestDoubleComponent {
  @Input() materialInstallList;
  @Input() selectedMaterial;
  @Input() selectedInstall;
  @Input() used;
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


describe('SeedsystemfocusComponent', () => {
  let component: SeedsystemfocusComponent;
  let fixture: ComponentFixture<SeedsystemfocusComponent>;


  const mockRestService = new MockRestServiceStub();

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevExtremeModule],
      declarations: [ SeedsystemfocusComponent,
        FittingComponent,
        MockComponent(ColorselectorComponent),
        MockComponent(CompletesystemmaterialComponent),
        MockComponent(MaterialinstallComponent)
       ],
       providers: [
        {provide: RestSystemService, useValue: mockRestService}
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SeedsystemfocusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
