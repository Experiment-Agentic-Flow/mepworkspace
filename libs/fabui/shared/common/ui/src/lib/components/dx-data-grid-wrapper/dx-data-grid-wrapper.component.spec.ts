import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { FabuiDxDataGridWrapperComponent } from './dx-data-grid-wrapper.component';

@Component({
  standalone: true,
  imports: [FabuiDxDataGridWrapperComponent],
  template: `
    <fabui-dx-data-grid-wrapper>
      <div class="dx-datagrid">Grid Content</div>
    </fabui-dx-data-grid-wrapper>
  `,
})
class TestHostComponent {}

describe('FabuiDxDataGridWrapperComponent', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let hostComponent: TestHostComponent;
  let wrapperComponent: FabuiDxDataGridWrapperComponent;

  beforeEach(async () => {
    jest.resetAllMocks();

    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    hostComponent = fixture.componentInstance;
    fixture.detectChanges();
    wrapperComponent = fixture.debugElement.query(By.directive(FabuiDxDataGridWrapperComponent)).componentInstance;
  });

  it('should create when rendered in host template', () => {
    const wrapper = fixture.debugElement.query(By.directive(FabuiDxDataGridWrapperComponent));

    expect(wrapper).toBeTruthy();
  });

  it('should project content when host provides grid markup', () => {
    const projected = fixture.nativeElement.querySelector('.dx-datagrid');

    expect(projected).toBeTruthy();
    expect(projected.textContent).toContain('Grid Content');
  });

  it('should render wrapper container class', () => {
    const wrapperEl = fixture.nativeElement.querySelector('.fabui-dx-data-grid-wrapper') as HTMLElement;

    expect(wrapperEl).toBeTruthy();
  });

  it('should show and hide the column chooser when the grid instance is available', () => {
    const showColumnChooser = jest.fn();
    const hideColumnChooser = jest.fn();

    (wrapperComponent as any).dataGrid = {
      instance: {
        showColumnChooser,
        hideColumnChooser,
      },
    };

    wrapperComponent.showColumnChooser();
    wrapperComponent.hideColumnChooser();

    expect(showColumnChooser).toHaveBeenCalled();
    expect(hideColumnChooser).toHaveBeenCalled();
  });

  it('should not throw when chooser methods are called without a grid instance', () => {
    expect(() => wrapperComponent.showColumnChooser()).not.toThrow();
    expect(() => wrapperComponent.hideColumnChooser()).not.toThrow();
  });

  it('should replace the chooser close icon when a chooser popup is present', () => {
    const popup = document.createElement('div');
    const closeIcon = document.createElement('span');
    closeIcon.className = 'dx-icon-close';
    popup.appendChild(closeIcon);

    const querySpy = jest.spyOn(document, 'querySelector').mockImplementation((selector: string) => {
      if (
        selector === '.dx-popup-wrapper.dx-datagrid-column-chooser-mode-drag' ||
        selector === '.dx-overlay-wrapper.dx-popup-wrapper'
      ) {
        return popup;
      }

      return null;
    });

    try {
      (wrapperComponent as any).addCloseButtonToColumnChooser();

      expect(closeIcon.className).toBe('modus-icons');
      expect(closeIcon.textContent).toBe('close');
    } finally {
      querySpy.mockRestore();
    }
  });

  it('should do nothing when the chooser popup is not available', () => {
    const querySpy = jest.spyOn(document, 'querySelector').mockReturnValue(null);

    try {
      (wrapperComponent as any).addCloseButtonToColumnChooser();

      expect(querySpy).toHaveBeenCalled();
    } finally {
      querySpy.mockRestore();
    }
  });

  it('should fall back to a later close icon selector when needed', () => {
    const popup = document.createElement('div');
    const buttonContent = document.createElement('div');
    buttonContent.className = 'dx-button-content';
    const closeIcon = document.createElement('span');
    closeIcon.className = 'dx-icon';
    buttonContent.appendChild(closeIcon);
    popup.appendChild(buttonContent);

    const querySpy = jest.spyOn(document, 'querySelector').mockImplementation((selector: string) => {
      if (
        selector === '.dx-popup-wrapper.dx-datagrid-column-chooser-mode-drag' ||
        selector === '.dx-overlay-wrapper.dx-popup-wrapper'
      ) {
        return popup;
      }

      return null;
    });

    try {
      (wrapperComponent as any).addCloseButtonToColumnChooser();

      expect(closeIcon.className).toBe('modus-icons');
      expect(closeIcon.textContent).toBe('close');
    } finally {
      querySpy.mockRestore();
    }
  });
});
