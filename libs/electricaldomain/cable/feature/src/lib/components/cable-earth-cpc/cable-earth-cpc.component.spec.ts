import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CableEarthCpcComponent } from './cable-earth-cpc.component';

describe('CableEarthCpcComponent', () => {
  let component: CableEarthCpcComponent;
  let fixture: ComponentFixture<CableEarthCpcComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CableEarthCpcComponent]
    });
    fixture = TestBed.createComponent(CableEarthCpcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
