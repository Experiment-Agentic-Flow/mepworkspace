import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PicklisteditjobitemComponent } from './picklisteditjobitem.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';

describe('PicklisteditjobitemComponent', () => {
  let component: PicklisteditjobitemComponent;
  let fixture: ComponentFixture<PicklisteditjobitemComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule],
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
