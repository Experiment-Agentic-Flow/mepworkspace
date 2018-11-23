import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FittingDetailComponent } from './fitting-detail.component';

describe('FittingDetailComponent', () => {
  let component: FittingDetailComponent;
  let fixture: ComponentFixture<FittingDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FittingDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FittingDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
