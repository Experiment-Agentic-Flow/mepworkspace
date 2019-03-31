import { DxButtonModule } from 'devextreme-angular';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { EquipmentComponent } from './equipment.component';
import { Observable, of } from 'rxjs';
import { EquipmentPayloadModel } from '@hcworkspace/persist';
import { Store } from '@ngrx/store';


describe('EquipmentComponent', () => {
  let component: EquipmentComponent;
  let fixture: ComponentFixture<EquipmentComponent>;
  let storeStub: Store<any>;

  beforeEach(async(() => {
    storeStub = <any>{ select() { return of(); }, dispatch() {}, pipe() {} };
    TestBed.configureTestingModule({
      imports:[NgxDatatableModule, DxButtonModule],
      declarations: [ EquipmentComponent ],
      providers: [
        { provide: Store, useFactory: () => storeStub }
      ]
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
