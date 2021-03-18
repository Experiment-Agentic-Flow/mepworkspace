import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProcurmentListsComponent } from './procurment-lists.component';

describe('ProcurmentListsComponent', () => {
  let component: ProcurmentListsComponent;
  let fixture: ComponentFixture<ProcurmentListsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ProcurmentListsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProcurmentListsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
