import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PicklisteditComponent } from './picklistsedit.component';
import { DevExtremeModule } from 'devextreme-angular';

describe('PicklisteditComponent', () => {
  let component: PicklisteditComponent;
  let fixture: ComponentFixture<PicklisteditComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevExtremeModule],
      declarations: [ PicklisteditComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PicklisteditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
