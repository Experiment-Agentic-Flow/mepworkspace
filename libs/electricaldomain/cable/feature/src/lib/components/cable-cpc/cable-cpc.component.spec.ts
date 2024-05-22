import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CableCpcComponent } from './cable-cpc.component';

describe('CableCpcComponent', () => {
  let component: CableCpcComponent;
  let fixture: ComponentFixture<CableCpcComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CableCpcComponent]
    });
    fixture = TestBed.createComponent(CableCpcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
