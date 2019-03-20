import { DxButtonModule } from 'devextreme-angular';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { EquipmentComponent } from './equipment.component';
import { Observable } from 'rxjs';
import { EquipmentPayloadModel } from '@hcworkspace/persist';
 

describe('EquipmentComponent', () => {
  let component: EquipmentComponent;
  let fixture: ComponentFixture<EquipmentComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports:[NgxDatatableModule, DxButtonModule],
      declarations: [ EquipmentComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EquipmentComponent);
    component = fixture.componentInstance;
 
    const equipmentVar = new Observable<EquipmentPayloadModel>();
    component.equipment = equipmentVar;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
