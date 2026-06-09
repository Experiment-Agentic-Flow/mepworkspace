import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ViewerBreadcrumbComponent } from './viewer-breadcrumb.component';
import { ViewerStateMachineService, ViewerState } from '@hcworkspace/fabui-design/shared/data-access';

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

  it('should emit navigated event on navigate to parent', () => {
    // Arrange
    stateMachine.enterWorkPackageMode();
    stateMachine.focusWorkPackage('wp-1');
    stateMachine.setAssemblySubFocus('asm-1', 'Assembly 1');
    fixture.detectChanges();

    const spy = jest.fn();
    component.navigated.subscribe(spy);

    // Act
    component.onNavigateToParent();

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should clear assembly sub-focus on close when sub-focus is active', () => {
    // Arrange
    stateMachine.enterWorkPackageMode();
    stateMachine.focusWorkPackage('wp-1');
    stateMachine.setAssemblySubFocus('asm-1', 'Assembly 1');
    fixture.detectChanges();
    expect(component.hasSubFocus()).toBe(true);

    const spy = jest.fn();
    component.navigated.subscribe(spy);

    // Act
    component.onClose();

    // Assert
    expect(component.hasSubFocus()).toBe(false);
    expect(spy).toHaveBeenCalled();
  });

  it('should exit assembly focus on close when in AssemblyFocus state', () => {
    // Arrange
    stateMachine.enterWorkPackageMode();
    stateMachine.focusWorkPackage('wp-1');
    stateMachine.focusAssembly('asm-1', 'Assembly 1');
    fixture.detectChanges();

    const spy = jest.fn();
    component.navigated.subscribe(spy);

    // Act
    component.onClose();

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should exit work package creation on close when in WorkPackageCreation state', () => {
    // Arrange
    stateMachine.enterWorkPackageMode();
    stateMachine.enterWorkPackageCreation();
    fixture.detectChanges();

    const spy = jest.fn();
    component.navigated.subscribe(spy);

    // Act
    component.onClose();

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should exit assembly creation on close when in AssemblyCreation state', () => {
    // Arrange
    stateMachine.enterWorkPackageMode();
    stateMachine.focusWorkPackage('wp-1');
    stateMachine.enterAssemblyCreation();
    fixture.detectChanges();

    const spy = jest.fn();
    component.navigated.subscribe(spy);

    // Act
    component.onClose();

    // Assert
    expect(spy).toHaveBeenCalled();
  });

  it('should show sub-focus name as barLabel when sub-focus is active', () => {
    // Arrange
    stateMachine.enterWorkPackageMode();
    stateMachine.focusWorkPackage('wp-1');
    stateMachine.setAssemblySubFocus('asm-1', 'Assembly Sub Name');
    fixture.detectChanges();

    // Assert
    expect(component.barLabel()).toBe('Assembly Sub Name');
  });

  it('should show creation label when in creation mode with no focused item', () => {
    // Arrange
    stateMachine.enterWorkPackageMode();
    stateMachine.enterWorkPackageCreation();
    fixture.detectChanges();

    // Assert
    expect(component.barLabel()).toBe('New Item');
  });
});
