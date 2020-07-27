import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SysPropsActionsComponent } from './sys-props-actions.component';
import { TeklamepSharedButtonModule } from '@hcworkspace/teklamep/shared/button';

describe('SysPropsActionsComponent', () => {
  let component: SysPropsActionsComponent;
  let fixture: ComponentFixture<SysPropsActionsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepSharedButtonModule],
      declarations: [SysPropsActionsComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SysPropsActionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
