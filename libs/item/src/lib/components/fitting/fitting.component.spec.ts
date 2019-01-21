import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DevExtremeModule } from 'devextreme-angular';

import { FittingComponent } from './fitting.component';

describe('FittingComponent', () => {
  let component: FittingComponent;
  let fixture: ComponentFixture<FittingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevExtremeModule],
      declarations: [ FittingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FittingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
