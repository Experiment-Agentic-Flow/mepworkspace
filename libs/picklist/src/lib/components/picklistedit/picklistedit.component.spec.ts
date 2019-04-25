import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PicklisteditComponent } from './picklistsedit.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';

describe('PicklisteditComponent', () => {
  let component: PicklisteditComponent;
  let fixture: ComponentFixture<PicklisteditComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule],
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
