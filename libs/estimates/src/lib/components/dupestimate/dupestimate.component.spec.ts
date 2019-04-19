import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DupestimateComponent } from './dupestimate.component';
import { DevExtremeModule } from 'devextreme-angular';

describe('DupestimateComponent', () => {
  let component: DupestimateComponent;
  let fixture: ComponentFixture<DupestimateComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevExtremeModule],
      declarations: [ DupestimateComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DupestimateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
