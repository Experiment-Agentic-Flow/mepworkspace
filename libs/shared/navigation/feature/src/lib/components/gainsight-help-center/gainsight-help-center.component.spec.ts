import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GainsightHelpCenterComponent } from './gainsight-help-center.component';

describe('GainsightHelpCenterComponent', () => {
  let component: GainsightHelpCenterComponent;
  let fixture: ComponentFixture<GainsightHelpCenterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GainsightHelpCenterComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(GainsightHelpCenterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
