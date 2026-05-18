import { Component, TemplateRef, ViewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { IOutputData, SplitAreaDirective, SplitComponent } from 'angular-split';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import {
  CanvasLayoutComponent,
  HORIZONTAL_SIZES_STORAGE_KEY,
  VERTICAL_SIZES_STORAGE_KEY,
} from './canvas-layout.component';

@Component({ template: `<ng-template #tpl><div id="custom-header-content">Custom Header</div></ng-template>` })
class TestHostComponent {
  @ViewChild('tpl', { static: true }) tpl: TemplateRef<unknown>;
}

describe('CanvasLayoutComponent', () => {
  let localStorageService: LocalStorageService;

  beforeEach(() => {
    const localStoreMock: Record<string, any> = {};
    localStorageService = MockService(LocalStorageService, {
      get: jest.fn().mockImplementation((key: string) => localStoreMock[key]),
      set: jest.fn().mockImplementation((key: string, value: any) => (localStoreMock[key] = value)),
    });

    TestBed.configureTestingModule({
      declarations: [CanvasLayoutComponent, MockComponent(SplitComponent), MockDirective(SplitAreaDirective), TestHostComponent],
      imports: [CommonModule],
      providers: [{ provide: LocalStorageService, useValue: localStorageService },
        provideZoneChangeDetection()
      ],
    });
  });

  let component: CanvasLayoutComponent;
  let fixture: ComponentFixture<CanvasLayoutComponent>;

  beforeEach(() => {
    fixture = undefined;
    component = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(CanvasLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  describe('constructor', () => {
    it('should get horizontal sizes from local storage if available', () => {
      localStorageService.set(HORIZONTAL_SIZES_STORAGE_KEY, [300, '*', 400]);

      createComponent();

      expect(component.horizontalSizes).toEqual([300, '*', 400]);
    });

    it('should set default horizontal sizes if not available in local storage', () => {
      createComponent();

      expect(component.horizontalSizes).toEqual([225, '*', 382]);
    });

    it('should get vertical sizes from local storage if available', () => {
      localStorageService.set(VERTICAL_SIZES_STORAGE_KEY, [300, '*']);

      createComponent();

      expect(component.verticalSizes).toEqual([300, '*']);
    });

    it('should set default vertical sizes if not available in local storage', () => {
      createComponent();

      expect(component.verticalSizes).toEqual(['*', 400]);
    });
  });

  describe('onLeftPanelCloseClick', () => {
    it('should emit leftPanelClose', () => {
      createComponent();
      jest.spyOn(component.leftPanelClose, 'emit').mockImplementation(() => {});

      component.onLeftPanelCloseClick();

      expect(component.leftPanelClose.emit).toHaveBeenCalled();
    });
  });

  describe('onRightPanelCloseClick', () => {
    it('should emit rightPanelClose', () => {
      createComponent();
      jest.spyOn(component.rightPanelClose, 'emit').mockImplementation(() => {});

      component.onRightPanelCloseClick();

      expect(component.rightPanelClose.emit).toHaveBeenCalled();
    });
  });

  describe('right panel header', () => {
    describe('default header', () => {
      it('should render h3 with rightPanelTitle when customRightPanelHeaderTemplate is not set', () => {
        createComponent();
        fixture.componentRef.setInput('rightPanelTitle', 'My Right Panel');
        fixture.detectChanges();

        const h3 = fixture.nativeElement.querySelector('aside header.right h3');
        expect(h3?.textContent?.trim()).toBe('My Right Panel');
      });

      it('should not render close button when rightPanelClose has no observers', () => {
        createComponent();
        fixture.componentRef.setInput('rightPanelTitle', 'My Right Panel');
        fixture.detectChanges();

        const closeBtn = fixture.nativeElement.querySelector('#closeRightCanvasPanelBtn');
        expect(closeBtn).toBeNull();
      });

      it('should render close button when rightPanelClose has observers', () => {
        createComponent();
        fixture.componentRef.setInput('rightPanelTitle', 'My Right Panel');
        const subscription = component.rightPanelClose.subscribe(() => {});
        fixture.detectChanges();

        const closeBtn = fixture.nativeElement.querySelector('#closeRightCanvasPanelBtn');
        expect(closeBtn).not.toBeNull();
        subscription.unsubscribe();
      });

      it('should call onRightPanelCloseClick when close button is clicked', () => {
        createComponent();
        fixture.componentRef.setInput('rightPanelTitle', 'My Right Panel');
        component.rightPanelClose.subscribe(() => {});
        fixture.detectChanges();
        jest.spyOn(component, 'onRightPanelCloseClick');

        fixture.nativeElement.querySelector('#closeRightCanvasPanelBtn').click();

        expect(component.onRightPanelCloseClick).toHaveBeenCalled();
      });
    });

    describe('custom template', () => {
      it('should render custom template instead of default h3 when customRightPanelHeaderTemplate is set', () => {
        const hostFixture = TestBed.createComponent(TestHostComponent);
        hostFixture.detectChanges();

        createComponent();
        fixture.componentRef.setInput('rightPanelTitle', 'My Right Panel');
        fixture.componentRef.setInput('customRightPanelHeaderTemplate', hostFixture.componentInstance.tpl);
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('#custom-header-content')).not.toBeNull();
        expect(fixture.nativeElement.querySelector('aside header.right h3')).toBeNull();
      });
    });
  });

  describe('onHorizontalDragEnd', () => {
    it('when left panel is open, should remember horizontal sizes and save to local storage', () => {
      localStorageService.set(HORIZONTAL_SIZES_STORAGE_KEY, [300, '*', 400]);
      createComponent();
      fixture.componentRef.setInput('leftPanelTitle', 'Left Panel');

      const dragEndData = { sizes: [500, '*'] } as IOutputData;
      component.onHorizontalDragEnd(dragEndData);

      expect(component.horizontalSizes).toEqual([500, '*', 400]);
      expect(localStorageService.get(HORIZONTAL_SIZES_STORAGE_KEY)).toEqual([500, '*', 400]);
    });

    it('when right panel is open, should remember horizontal sizes and save to local storage', () => {
      localStorageService.set(HORIZONTAL_SIZES_STORAGE_KEY, [300, '*', 400]);
      createComponent();
      fixture.componentRef.setInput('rightPanelTitle', 'Right Panel');

      const dragEndData = { sizes: ['*', 600] } as IOutputData;
      component.onHorizontalDragEnd(dragEndData);

      expect(component.horizontalSizes).toEqual([300, '*', 600]);
      expect(localStorageService.get(HORIZONTAL_SIZES_STORAGE_KEY)).toEqual([300, '*', 600]);
    });

    it('when both panels are open, should remember horizontal sizes and save to local storage', () => {
      localStorageService.set(HORIZONTAL_SIZES_STORAGE_KEY, [300, '*', 400]);
      createComponent();
      fixture.componentRef.setInput('leftPanelTitle', 'Left Panel');
      fixture.componentRef.setInput('rightPanelTitle', 'Right Panel');

      const dragEndData = { sizes: [500, '*', 600] } as IOutputData;
      component.onHorizontalDragEnd(dragEndData);

      expect(component.horizontalSizes).toEqual([500, '*', 600]);
      expect(localStorageService.get(HORIZONTAL_SIZES_STORAGE_KEY)).toEqual([500, '*', 600]);
    });
  });

  describe('onVerticalDragEnd', () => {
    it('should remember vertical sizes and save to local storage', () => {
      createComponent();
      const dragEndData = { sizes: ['*', 600] } as IOutputData;

      component.onVerticalDragEnd(dragEndData);

      expect(component.verticalSizes).toEqual(['*', 600]);
      expect(localStorageService.get(VERTICAL_SIZES_STORAGE_KEY)).toEqual(['*', 600]);
    });
  });
});
