import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FinalrentalequipmentComponent } from './finalrentalequipment.component';

describe('FinalrentalequipmentComponent', () => {
  let component: FinalrentalequipmentComponent;
  let fixture: ComponentFixture<FinalrentalequipmentComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FinalrentalequipmentComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FinalrentalequipmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
