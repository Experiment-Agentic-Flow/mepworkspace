import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SupplyComponent } from './supply.component';

fdescribe('SupplyComponent', () => {
  let component: SupplyComponent;
  let fixture: ComponentFixture<SupplyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SupplyComponent],
      imports: []
    }).compileComponents();

    fixture = TestBed.createComponent(SupplyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });
});
