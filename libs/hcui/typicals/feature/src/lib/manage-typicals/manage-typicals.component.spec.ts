import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManageTypicalsComponent } from './manage-typicals.component';

describe('ManageTypicalsComponent', () => {
  let component: ManageTypicalsComponent;
  let fixture: ComponentFixture<ManageTypicalsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ManageTypicalsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ManageTypicalsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
