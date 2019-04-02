import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { NewSizeComponent } from './new-size.component';
import { DxFormModule } from 'devextreme-angular';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';

describe('NewSizeComponent', () => {
  let component: NewSizeComponent;
  let fixture: ComponentFixture<NewSizeComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [         DevextremeTestDoublesModule],
      declarations: [ NewSizeComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NewSizeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
