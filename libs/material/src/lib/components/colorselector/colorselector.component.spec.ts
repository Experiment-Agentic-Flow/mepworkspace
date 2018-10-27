import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ColorselectorComponent } from './colorselector.component';
import { DevExtremeModule } from 'devextreme-angular';

describe('ColorselectorComponent', () => {
  let component: ColorselectorComponent;
  let fixture: ComponentFixture<ColorselectorComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevExtremeModule],
      declarations: [ ColorselectorComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ColorselectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
