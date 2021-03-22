import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InformationForSupplierComponent } from './information-for-supplier.component';

describe('InformationForSupplierComponent', () => {
  let component: InformationForSupplierComponent;
  let fixture: ComponentFixture<InformationForSupplierComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InformationForSupplierComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(InformationForSupplierComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
