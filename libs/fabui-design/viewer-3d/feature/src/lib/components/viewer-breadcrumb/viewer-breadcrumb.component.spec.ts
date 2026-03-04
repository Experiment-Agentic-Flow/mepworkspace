import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ViewerBreadcrumbComponent } from './viewer-breadcrumb.component';
import {
  ViewerStateMachineService,
  ViewerState,
} from '@hcworkspace/fabui-design/shared/data-access';

describe('ViewerBreadcrumbComponent', () => {
  let component: ViewerBreadcrumbComponent;
  let fixture: ComponentFixture<ViewerBreadcrumbComponent>;
  let stateMachine: ViewerStateMachineService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ViewerBreadcrumbComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    stateMachine = TestBed.inject(ViewerStateMachineService);
    fixture = TestBed.createComponent(ViewerBreadcrumbComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    stateMachine.reset();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not be visible in Default state', () => {
    expect(component.isVisible()).toBe(false);
  });

  it('should be visible in WorkPackageMode', () => {
    stateMachine.enterWorkPackageMode();
    fixture.detectChanges();
    expect(component.isVisible()).toBe(true);
  });

  it('should be visible in focus mode', () => {
    stateMachine.enterWorkPackageMode();
    stateMachine.focusWorkPackage('wp-1');
    fixture.detectChanges();
    expect(component.isVisible()).toBe(true);
    expect(component.isFocusMode()).toBe(true);
  });

  it('should emit navigated event on close', () => {
    stateMachine.enterWorkPackageMode();
    stateMachine.focusWorkPackage('wp-1');
    fixture.detectChanges();

    const spy = jest.fn();
    component.navigated.subscribe(spy);

    component.onClose();

    expect(spy).toHaveBeenCalledWith(ViewerState.WorkPackageMode);
  });
});
