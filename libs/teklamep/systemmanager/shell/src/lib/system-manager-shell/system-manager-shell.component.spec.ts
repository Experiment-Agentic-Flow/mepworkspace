import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SystemManagerShellComponent } from './system-manager-shell.component';
import { TeklamepSharedButtonModule } from '@hcworkspace/teklamep/shared/button';
import { TeklamepSharedSingleOptionListModule } from '@hcworkspace/teklamep/shared/single-option-list';
import { FormsModule } from '@angular/forms';
import { UserDefinedSysPropsComponent } from '../user-defined-sys-props/user-defined-sys-props.component';
import { SysPropsActionsComponent } from '../sys-props-actions/sys-props-actions.component';

describe('SystemManagerShellComponent', () => {
  let component: SystemManagerShellComponent;
  let fixture: ComponentFixture<SystemManagerShellComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepSharedButtonModule, TeklamepSharedSingleOptionListModule, FormsModule],
      declarations: [SystemManagerShellComponent, UserDefinedSysPropsComponent, SysPropsActionsComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SystemManagerShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
