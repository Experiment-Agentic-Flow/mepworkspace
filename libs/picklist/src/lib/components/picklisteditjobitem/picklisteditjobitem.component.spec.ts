import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PicklisteditjobitemComponent } from './picklisteditjobitem.component';
import { DevExtremeModule } from 'devextreme-angular';

describe('PicklisteditjobitemComponent', () => {
  let component: PicklisteditjobitemComponent;
  let fixture: ComponentFixture<PicklisteditjobitemComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevExtremeModule],
      declarations: [ PicklisteditjobitemComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PicklisteditjobitemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
