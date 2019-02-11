import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SeedsystemsComponent  } from '../../components/seedsystems/seedsystems.component';
import { FittingDetailComponent } from '../../components/fitting-detail/fitting-detail.component'
import { ItemsCatalogComponent } from '../../components/items-catalog/items-catalog.component'
import { NextgenContentBrowserComponent } from '../../components/nextgen-content-browser/nextgen-content-browser.component'
import { CompletesystemmaterialComponent, ColorselectorComponent, MaterialinstallComponent } from '@hcworkspace/material'
import { ItemComponent } from './item.component';
import { MaterialJointView, ConfigureMaterialView, Material, Joint, RestSystemService } from '@hcworkspace/persist';
import { of } from 'rxjs';
import { DevExtremeModule } from 'devextreme-angular';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store } from 'node_modules/@ngrx/store';
import { PersistConfigService } from '@hcworkspace/persist';
import { PicklistCatalogComponent } from '../../components/picklist-catalog/picklist-catalog.component';
import { MockComponent } from 'ng-mocks';
import { SeedsystemfocusComponent } from '../../components/seedsystemfocus/seedsystemfocus.component';
import { Component, Input } from '@angular/core';

@Component({ selector: 'mep-seedsystemfocus', template: '' })
class SeedsystemfocusTestDoubleComponent {
  @Input() onBeforeSavingSystemFocused;
  @Input() material;
  @Input() joint;
  @Input() materialInstall;
  @Input() selectedConfigureMaterial;
  @Input() selectedConfigureItem;
}


describe('ItemComponent', () => {
  let component: ItemComponent;
  let fixture: ComponentFixture<ItemComponent>;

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



    const systems = new Array<ConfigureMaterialView>();

    const item: ConfigureMaterialView = {
      id: '1',
      estimateid: '1',
      systemName: 'ron system',
      systemColor: 'green',
      createdDate: '1/4/2020',
      modifiedDate: '1/5/2020',
      context: 'SEED',
      materialJointList: mj,
      update: false
    }
    systems.push(item);


    const mockRestService = jasmine.createSpyObj('RestSystemService',
      [
        'getSystemMaterials',
        'getMaterialInstall',
        'initSystemMaterials',
        'getMaterials',
        'initMaterials',
        'getJoints',
        'initJoints'
      ]);

    const material = new Array<Material>();
    const mat: Material = {
      materialId: 3,
      materialName: 'Carbon Steel',
      base64ImageMaterial: 'string'
    };
    material.push(mat);

    const joint = new Array<Joint>();
    const jointOne: Joint = {
      jointId: 3,
      jointName: 'Threaded'
    }
    joint.push(jointOne);

    mockRestService.getSystemMaterials.and.returnValue(of(systems));
    mockRestService.getMaterialInstall.and.returnValue(of());
    mockRestService.getMaterials.and.returnValue(of(material));
    mockRestService.getJoints.and.returnValue(of(joint))


    TestBed.configureTestingModule({
      imports: [
        DevExtremeModule,
        RouterTestingModule,
        HttpClientTestingModule,
      ],
<<<<<<< HEAD
      declarations: [
        ItemComponent,
        MockComponent(SeedsystemsComponent),
        MockComponent(FittingDetailComponent),
        MockComponent(NextgenContentBrowserComponent),
        MockComponent(CompletesystemmaterialComponent),
        MockComponent(ColorselectorComponent),
        MockComponent(ItemsCatalogComponent),
        MockComponent(PicklistCatalogComponent),
        SeedsystemfocusTestDoubleComponent
=======
      declarations: [
        ItemComponent,
        SeedsystemsComponent,
        SeedsystemfocusComponent,
        FittingComponent,
        FittingDetailComponent,
        NextgenContentBrowserComponent,
        CompletesystemmaterialComponent,
        ColorselectorComponent,
        MockComponent(ItemsCatalogComponent),
        MockComponent(PicklistCatalogComponent),
        MockComponent(MaterialinstallComponent)
>>>>>>> HON-786
      ],
      providers: [
        { provide: RestSystemService, useValue: mockRestService },
        { provide: PersistConfigService, useValue: {}},
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {} }) },
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {

    expect(component).toBeTruthy();
  });
});
