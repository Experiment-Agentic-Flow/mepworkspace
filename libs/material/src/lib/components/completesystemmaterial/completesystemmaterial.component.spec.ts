import { Joint } from '../../../../../persist/src/lib/material/models/joint.model';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { CompletesystemmaterialComponent } from './completesystemmaterial.component';
import { DevExtremeModule } from 'devextreme-angular';
import { Material } from '../../../../../persist/src/lib/material/models/material.model';


describe('CompletesystemmaterialComponent', () => {
  let component: CompletesystemmaterialComponent;
  let fixture: ComponentFixture<CompletesystemmaterialComponent>;
  const jointmodel: Joint = {"jointId": 1, "jointName": "test"};
  const materialmodel: Material = {"materialId": 1, "materialName": "test", "base64ImageMaterial": "test"};
  
  
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevExtremeModule],
      declarations: [ CompletesystemmaterialComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CompletesystemmaterialComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });


describe('change methods', () => {

  it('should emit when joint changed', () => {
    let selectedJoint: Joint;
    component.jointSelected.subscribe((model: Joint) => selectedJoint = model);
    component.onJointChanged(jointmodel);
    expect(selectedJoint.jointId).toBe(1);
    expect(selectedJoint.jointName).toBe("test");
  });


  it('should emit when material changed', () => {
    let selectedMaterial: Material;
    component.materialSelected.subscribe((model: Material) => selectedMaterial = model);
    component.onMaterialChanged(materialmodel);
    expect(selectedMaterial.materialId).toBe(1);
    expect(selectedMaterial.materialName).toBe("test");
    expect(selectedMaterial.base64ImageMaterial).toBe("test");
  });


  it('should remove a systemmaterial', () => {
    let called = false;
    component.removeMaterialJointSelected.subscribe(x=>{
      called = true;
    });
   
    component.removeSystemMaterial();
    expect(called).toBe(true);
  });
  
  });
});