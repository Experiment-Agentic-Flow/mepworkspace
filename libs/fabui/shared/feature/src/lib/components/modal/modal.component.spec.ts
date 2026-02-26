import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModalComponent } from './modal.component';
import { Component, PLATFORM_ID, ViewChild, SimpleChange, provideZoneChangeDetection } from '@angular/core';
import { DomPortalOutlet } from '@angular/cdk/portal';
import { TranslocoTestingModule } from '@jsverse/transloco';
import enUS from '../../assets/i18n/en-US.json';
import enGB from '../../assets/i18n/en-GB.json';

@Component({
  standalone: true,
  imports: [ModalComponent],
  template: `
    <fabui-modal
      [visible]="visible"
      [title]="title"
      [subtitle]="subtitle"
      [width]="width"
      [maxWidth]="maxWidth"
      [maxHeight]="maxHeight"
      [closeOnBackdropClick]="closeOnBackdropClick"
      (closed)="onClosed()">
      <div class="modal-content">Test Content</div>
      <div footer class="modal-footer-content">
        <button>Cancel</button>
        <button>OK</button>
      </div>
    </fabui-modal>
  `
})
class TestHostComponent {
  @ViewChild(ModalComponent) modalComponent!: ModalComponent;

  visible = false;
  title = 'Test Modal';
  subtitle = 'Test Subtitle';
  width = '800px';
  maxWidth = '90vw';
  maxHeight = '90vh';
  closeOnBackdropClick = true;

  onClosed = jest.fn();
}

const translocoModule = TranslocoTestingModule.forRoot({
  langs: {
    'en-US': { sharedComponents: enUS },
    'en-GB': { sharedComponents: enGB },
  },
  translocoConfig: {
    availableLangs: ['en-US', 'en-GB'],
    defaultLang: 'en-US',
  },
});

describe('ModalComponent', () => {
  afterEach(() => {
    // Clean up any modal containers left in the DOM
    const modalContainers = document.querySelectorAll('.fabui-modal-container');
    modalContainers.forEach(container => container.remove());
    document.body.style.overflow = '';

    // Reset TestBed
    TestBed.resetTestingModule();
  });

  describe('Component Initialization', () => {
    let component: ModalComponent;
    let fixture: ComponentFixture<ModalComponent>;

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [ModalComponent, translocoModule],
      }).compileComponents();

      fixture = TestBed.createComponent(ModalComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should have default input values', () => {
      expect(component.visible).toBe(false);
      expect(component.title).toBe('');
      expect(component.subtitle).toBe('');
      expect(component.width).toBe('800px');
      expect(component.maxWidth).toBe('90vw');
      expect(component.maxHeight).toBe('90vh');
      expect(component.closeOnBackdropClick).toBe(true);
    });

    it('should initialize as standalone component', () => {
      const metadata = (ModalComponent as any).ɵcmp || (ModalComponent as any).ɵfac;
      expect(metadata).toBeDefined();
    });
  });

  describe('Input Properties', () => {
    let hostComponent: TestHostComponent;
    let hostFixture: ComponentFixture<TestHostComponent>;

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [TestHostComponent, translocoModule],
      }).compileComponents();

      hostFixture = TestBed.createComponent(TestHostComponent);
      hostComponent = hostFixture.componentInstance;
      hostFixture.detectChanges();
    });

    afterEach(() => {
      hostFixture.destroy();
    });

    it('should accept and display title', async () => {
      hostComponent.visible = true;
      hostComponent.title = 'Custom Title';
      hostFixture.detectChanges();
      await hostFixture.whenStable();
      hostFixture.detectChanges();

      const modalTitle = document.querySelector('.modal-title');
      expect(modalTitle?.textContent?.trim()).toBe('Custom Title');
    });

    it('should accept and display subtitle', async () => {
      hostComponent.visible = true;
      hostComponent.subtitle = 'Custom Subtitle';
      hostFixture.detectChanges();
      await hostFixture.whenStable();
      hostFixture.detectChanges();

      const modalSubtitle = document.querySelector('.modal-subtitle');
      expect(modalSubtitle?.textContent?.trim()).toBe('Custom Subtitle');
    });

    it('should not display subtitle when empty', async () => {
      hostComponent.visible = true;
      hostComponent.subtitle = '';
      hostFixture.detectChanges();
      await hostFixture.whenStable();
      hostFixture.detectChanges();

      const modalSubtitle = document.querySelector('.modal-subtitle');
      expect(modalSubtitle).toBeNull();
    });

    it('should apply custom width', async () => {
      hostComponent.visible = true;
      hostComponent.width = '600px';
      hostFixture.detectChanges();
      await hostFixture.whenStable();
      hostFixture.detectChanges();

      const modalContainer = document.querySelector('.modal-container') as HTMLElement;
      expect(modalContainer?.style.width).toBe('600px');
    });

    it('should apply custom maxWidth', async () => {
      hostComponent.visible = true;
      hostComponent.maxWidth = '95vw';
      hostFixture.detectChanges();
      await hostFixture.whenStable();
      hostFixture.detectChanges();

      const modalContainer = document.querySelector('.modal-container') as HTMLElement;
      expect(modalContainer?.style.maxWidth).toBe('95vw');
    });

    it('should apply custom maxHeight', async () => {
      hostComponent.visible = true;
      hostComponent.maxHeight = '80vh';
      hostFixture.detectChanges();
      await hostFixture.whenStable();
      hostFixture.detectChanges();

      const modalContainer = document.querySelector('.modal-container') as HTMLElement;
      expect(modalContainer?.style.maxHeight).toBe('80vh');
    });

    it('should accept closeOnBackdropClick input property', () => {
      hostComponent.closeOnBackdropClick = false;
      hostFixture.detectChanges();

      expect(hostComponent.modalComponent.closeOnBackdropClick).toBe(false);

      hostComponent.closeOnBackdropClick = true;
      hostFixture.detectChanges();

      expect(hostComponent.modalComponent.closeOnBackdropClick).toBe(true);
    });
  });

  describe('ngOnChanges - Visibility', () => {
    let hostComponent: TestHostComponent;
    let hostFixture: ComponentFixture<TestHostComponent>;

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [TestHostComponent, translocoModule],
      }).compileComponents();

      hostFixture = TestBed.createComponent(TestHostComponent);
      hostComponent = hostFixture.componentInstance;
      hostFixture.detectChanges();
    });

    afterEach(() => {
      hostFixture.destroy();
    });

    it('should attach modal to body when visible changes to true', () => {
      hostComponent.visible = true;
      hostFixture.detectChanges();

      const modalContainer = document.querySelector('.fabui-modal-container');
      expect(modalContainer).toBeTruthy();
      expect(document.body.contains(modalContainer)).toBe(true);
    });

    it('should prevent body scroll when modal opens', () => {
      hostComponent.visible = true;
      hostFixture.detectChanges();

      expect(document.body.style.overflow).toBe('hidden');
    });

    it('should detach modal from body when visible changes to false', () => {
      hostComponent.visible = true;
      hostFixture.detectChanges();

      hostComponent.visible = false;
      hostFixture.detectChanges();

      // Portal outlet should still exist but content should be detached
      const modalOverlay = document.querySelector('.modal-overlay');
      expect(modalOverlay).toBeNull();
    });

    it('should restore body scroll when modal closes', () => {
      hostComponent.visible = true;
      hostFixture.detectChanges();

      hostComponent.visible = false;
      hostFixture.detectChanges();

      expect(document.body.style.overflow).toBe('');
    });

    it('should not do anything if visible property changes but not from/to boolean', () => {
      const changes = {
        title: new SimpleChange('Old Title', 'New Title', false)
      };

      const initialOverflow = document.body.style.overflow;
      hostComponent.modalComponent.ngOnChanges(changes);

      expect(document.body.style.overflow).toBe(initialOverflow);
    });
  });

  describe('Portal Management', () => {
    let hostComponent: TestHostComponent;
    let hostFixture: ComponentFixture<TestHostComponent>;

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [TestHostComponent, translocoModule],
      }).compileComponents();

      hostFixture = TestBed.createComponent(TestHostComponent);
      hostComponent = hostFixture.componentInstance;
      hostFixture.detectChanges();
    });

    afterEach(() => {
      hostFixture.destroy();
    });

    it('should create portal outlet only once', () => {
      hostComponent.visible = true;
      hostFixture.detectChanges();

      const firstContainer = document.querySelector('.fabui-modal-container');

      hostComponent.visible = false;
      hostFixture.detectChanges();

      hostComponent.visible = true;
      hostFixture.detectChanges();

      const secondContainer = document.querySelector('.fabui-modal-container');
      expect(firstContainer).toBe(secondContainer);
    });

    it('should create template portal only once', () => {
      hostComponent.visible = true;
      hostFixture.detectChanges();

      const portalOutlet = (hostComponent.modalComponent as any).portalOutlet;
      const firstPortal = (hostComponent.modalComponent as any).templatePortal;

      hostComponent.visible = false;
      hostFixture.detectChanges();

      hostComponent.visible = true;
      hostFixture.detectChanges();

      const secondPortal = (hostComponent.modalComponent as any).templatePortal;
      expect(firstPortal).toBe(secondPortal);
    });

    it('should not attach portal if already attached', () => {
      hostComponent.visible = true;
      hostFixture.detectChanges();

      const portalOutlet = (hostComponent.modalComponent as any).portalOutlet as DomPortalOutlet;
      const attachSpy = jest.spyOn(portalOutlet, 'attach');

      // Trigger ngOnChanges again with visible still true
      hostComponent.modalComponent.ngOnChanges({
        visible: new SimpleChange(true, true, false)
      });

      expect(attachSpy).not.toHaveBeenCalled();
    });
  });

  describe('Content Projection', () => {
    let hostComponent: TestHostComponent;
    let hostFixture: ComponentFixture<TestHostComponent>;

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [TestHostComponent, translocoModule],
      }).compileComponents();

      hostFixture = TestBed.createComponent(TestHostComponent);
      hostComponent = hostFixture.componentInstance;
      hostFixture.detectChanges(); // First detection to initialize ViewChild
      hostComponent.visible = true;
      hostFixture.detectChanges(); // Second detection to trigger portal rendering
    });

    afterEach(() => {
      hostFixture.destroy();
    });

    it('should project content into modal body', () => {
      const modalContent = document.querySelector('.modal-content');
      expect(modalContent?.textContent?.trim()).toBe('Test Content');
    });

    it('should project footer content', () => {
      const footerButtons = document.querySelectorAll('.modal-footer-content button');
      expect(footerButtons.length).toBe(2);
      expect(footerButtons[0].textContent?.trim()).toBe('Cancel');
      expect(footerButtons[1].textContent?.trim()).toBe('OK');
    });
  });

  describe('close() method', () => {
    let component: ModalComponent;

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [ModalComponent, translocoModule],
      }).compileComponents();

      const fixture = TestBed.createComponent(ModalComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should emit closed event', () => {
      const closedSpy = jest.fn();
      component.closed.subscribe(closedSpy);

      component.close();

      expect(closedSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('onBackdropClick() method', () => {
    let component: ModalComponent;

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [ModalComponent, translocoModule],
      }).compileComponents();

      const fixture = TestBed.createComponent(ModalComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should close modal when clicking backdrop', () => {
      const closeSpy = jest.spyOn(component, 'close');

      const targetElement = document.createElement('div');
      const mockEvent = {
        target: targetElement,
        currentTarget: targetElement
      } as unknown as MouseEvent;

      component.onBackdropClick(mockEvent);

      expect(closeSpy).toHaveBeenCalledTimes(1);
    });

    it('should not close modal when clicking inside modal content', () => {
      const closeSpy = jest.spyOn(component, 'close');

      const backdrop = document.createElement('div');
      const content = document.createElement('div');

      const mockEvent = {
        target: content,
        currentTarget: backdrop
      } as unknown as MouseEvent;

      component.onBackdropClick(mockEvent);

      expect(closeSpy).not.toHaveBeenCalled();
    });

    it('should not close modal when clicking backdrop and closeOnBackdropClick is false', () => {
      const closeSpy = jest.spyOn(component, 'close');
      component.closeOnBackdropClick = false;

      const targetElement = document.createElement('div');
      const mockEvent = {
        target: targetElement,
        currentTarget: targetElement
      } as unknown as MouseEvent;

      component.onBackdropClick(mockEvent);

      expect(closeSpy).not.toHaveBeenCalled();
    });

    it('should close modal when clicking backdrop and closeOnBackdropClick is true', () => {
      const closeSpy = jest.spyOn(component, 'close');
      component.closeOnBackdropClick = true;

      const targetElement = document.createElement('div');
      const mockEvent = {
        target: targetElement,
        currentTarget: targetElement
      } as unknown as MouseEvent;

      component.onBackdropClick(mockEvent);

      expect(closeSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('Close Button', () => {
    let hostComponent: TestHostComponent;
    let hostFixture: ComponentFixture<TestHostComponent>;

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [TestHostComponent, translocoModule],
      }).compileComponents();

      hostFixture = TestBed.createComponent(TestHostComponent);
      hostComponent = hostFixture.componentInstance;
      hostFixture.detectChanges(); // Initialize ViewChild
      hostComponent.visible = true;
      hostFixture.detectChanges(); // Trigger portal rendering
    });

    afterEach(() => {
      hostFixture.destroy();
    });

    it('should render close button with aria-label', async () => {
      await hostFixture.whenStable();
      hostFixture.detectChanges();

      const closeButton = document.querySelector('.modal-close-button') as HTMLButtonElement;
      expect(closeButton).toBeTruthy();
      expect(closeButton.getAttribute('aria-label')).toBe('Close modal');
      expect(closeButton.getAttribute('type')).toBe('button');
    });

    it('should emit closed event when close button is clicked', async () => {
      await hostFixture.whenStable();
      hostFixture.detectChanges();

      const closeButton = document.querySelector('.modal-close-button') as HTMLButtonElement;
      closeButton.click();

      expect(hostComponent.onClosed).toHaveBeenCalledTimes(1);
    });

    it('should render SVG icon in close button', () => {
      const closeButton = document.querySelector('.modal-close-button') as HTMLButtonElement;
      const svg = closeButton.querySelector('svg');

      expect(svg).toBeTruthy();
      expect(svg?.getAttribute('width')).toBe('20');
      expect(svg?.getAttribute('height')).toBe('20');
    });
  });

  describe('ngOnDestroy', () => {
    let modalComponent: ModalComponent;
    let hostComponent: TestHostComponent;
    let hostFixture: ComponentFixture<TestHostComponent>;

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [TestHostComponent, translocoModule],
      }).compileComponents();

      hostFixture = TestBed.createComponent(TestHostComponent);
      hostComponent = hostFixture.componentInstance;
      hostFixture.detectChanges(); // Initialize ViewChild
      modalComponent = hostComponent.modalComponent;
      hostComponent.visible = true;
      hostFixture.detectChanges(); // Trigger portal rendering
    });

    it('should detach modal from body on destroy', () => {
      const detachSpy = jest.spyOn(modalComponent as any, 'detachModalFromBody');

      modalComponent.ngOnDestroy();

      expect(detachSpy).toHaveBeenCalled();
    });

    it('should dispose portal outlet on destroy', () => {
      const portalOutlet = (modalComponent as any).portalOutlet as DomPortalOutlet;
      const disposeSpy = jest.spyOn(portalOutlet, 'dispose');

      modalComponent.ngOnDestroy();

      expect(disposeSpy).toHaveBeenCalled();
    });

    it('should remove modal container from DOM on destroy', () => {
      expect(document.querySelector('.fabui-modal-container')).toBeTruthy();

      modalComponent.ngOnDestroy();

      expect(document.querySelector('.fabui-modal-container')).toBeNull();
    });

    it('should restore body scroll on destroy', () => {
      expect(document.body.style.overflow).toBe('hidden');

      modalComponent.ngOnDestroy();

      expect(document.body.style.overflow).toBe('');
    });

    it('should handle destroy when portal outlet does not exist', () => {
      const newComponent = TestBed.createComponent(ModalComponent).componentInstance;

      // Should not throw error
      expect(() => newComponent.ngOnDestroy()).not.toThrow();
    });
  });

  describe('Server-Side Rendering (SSR)', () => {
    let ssrComponent: ModalComponent;
    let ssrFixture: ComponentFixture<ModalComponent>;

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [ModalComponent, translocoModule],
        providers: [
          { provide: PLATFORM_ID, useValue: 'server' },
        provideZoneChangeDetection()
      ]
      }).compileComponents();

      ssrFixture = TestBed.createComponent(ModalComponent);
      ssrComponent = ssrFixture.componentInstance;
      ssrFixture.detectChanges();
    });

    it('should not attach modal to body in server environment', () => {
      const attachSpy = jest.spyOn(ssrComponent as any, 'attachModalToBody');

      ssrComponent.visible = true;
      ssrComponent.ngOnChanges({
        visible: new SimpleChange(false, true, false)
      });

      // In SSR, attachModalToBody should not be called because isPlatformBrowser returns false
      expect(attachSpy).not.toHaveBeenCalled();
      expect(document.querySelector('.fabui-modal-container')).toBeNull();
    });

    it('should not modify body overflow in server environment on destroy', () => {
      const initialOverflow = document.body.style.overflow;

      ssrComponent.ngOnDestroy();

      expect(document.body.style.overflow).toBe(initialOverflow);
    });

    it('should handle ngOnChanges without errors in server environment', () => {
      ssrComponent.visible = true;

      expect(() => {
        ssrComponent.ngOnChanges({
          visible: new SimpleChange(false, true, false)
        });
      }).not.toThrow();
    });
  });

  describe('Edge Cases', () => {
    let hostComponent: TestHostComponent;
    let hostFixture: ComponentFixture<TestHostComponent>;

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [TestHostComponent, translocoModule],
      }).compileComponents();

      hostFixture = TestBed.createComponent(TestHostComponent);
      hostComponent = hostFixture.componentInstance;
      hostFixture.detectChanges();
    });

    afterEach(() => {
      hostFixture.destroy();
    });

    it('should handle rapid open/close cycles', () => {
      for (let i = 0; i < 5; i++) {
        hostComponent.visible = true;
        hostFixture.detectChanges();

        hostComponent.visible = false;
        hostFixture.detectChanges();
      }

      // Should not throw errors and should be in closed state
      expect(document.body.style.overflow).toBe('');
    });

    it('should handle missing modal template gracefully', () => {
      const bareComponent = TestBed.createComponent(ModalComponent).componentInstance;
      bareComponent.visible = true;

      expect(() => {
        bareComponent.ngOnChanges({
          visible: new SimpleChange(false, true, false)
        });
      }).not.toThrow();
    });

    it('should preserve other body styles when managing overflow', () => {
      document.body.style.backgroundColor = 'red';

      hostComponent.visible = true;
      hostFixture.detectChanges();

      expect(document.body.style.backgroundColor).toBe('red');
      expect(document.body.style.overflow).toBe('hidden');

      hostComponent.visible = false;
      hostFixture.detectChanges();

      expect(document.body.style.backgroundColor).toBe('red');
      expect(document.body.style.overflow).toBe('');

      // Cleanup
      document.body.style.backgroundColor = '';
    });

    it('should handle multiple modal instances', () => {
      const secondHostFixture = TestBed.createComponent(TestHostComponent);
      const secondHostComponent = secondHostFixture.componentInstance;
      secondHostFixture.detectChanges();

      hostComponent.visible = true;
      hostFixture.detectChanges();

      secondHostComponent.visible = true;
      secondHostFixture.detectChanges();

      const modalContainers = document.querySelectorAll('.fabui-modal-container');
      expect(modalContainers.length).toBe(2);

      secondHostFixture.destroy();
    });
  });

  describe('Accessibility', () => {
    let hostComponent: TestHostComponent;
    let hostFixture: ComponentFixture<TestHostComponent>;

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [TestHostComponent, translocoModule],
      }).compileComponents();

      hostFixture = TestBed.createComponent(TestHostComponent);
      hostComponent = hostFixture.componentInstance;
      hostFixture.detectChanges(); // Initialize ViewChild
      hostComponent.visible = true;
      hostFixture.detectChanges(); // Trigger portal rendering
    });

    afterEach(() => {
      hostFixture.destroy();
    });

    it('should have proper heading hierarchy', async () => {
      await hostFixture.whenStable();
      hostFixture.detectChanges();

      const heading = document.querySelector('.modal-title');
      expect(heading?.tagName.toLowerCase()).toBe('h2');
    });

    it('should have close button with proper aria-label', async () => {
      await hostFixture.whenStable();
      hostFixture.detectChanges();

      const closeButton = document.querySelector('.modal-close-button');
      expect(closeButton?.getAttribute('aria-label')).toBe('Close modal');
    });

    it('should have properly typed button elements', async () => {
      await hostFixture.whenStable();
      hostFixture.detectChanges();

      const closeButton = document.querySelector('.modal-close-button') as HTMLButtonElement;
      expect(closeButton?.getAttribute('type')).toBe('button');
    });
  });
});
