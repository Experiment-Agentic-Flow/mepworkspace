import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SystemManagerShellComponent } from './system-manager-shell.component';

describe('SystemManagerShellComponent', () => {
  let component: SystemManagerShellComponent;
  let fixture: ComponentFixture<SystemManagerShellComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SystemManagerShellComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SystemManagerShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // it('should create', () => {
  //   expect(component).toBeTruthy();
  // });
});
