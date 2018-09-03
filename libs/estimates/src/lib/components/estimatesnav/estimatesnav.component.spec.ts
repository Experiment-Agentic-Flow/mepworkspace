import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EstimatesnavComponent } from './estimatesnav.component';

describe('EstimatesnavComponent', () => {
  let component: EstimatesnavComponent;
  let fixture: ComponentFixture<EstimatesnavComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EstimatesnavComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimatesnavComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
