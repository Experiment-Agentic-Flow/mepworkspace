import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ModalComponent } from './modal.component';
import { Component, PLATFORM_ID, ViewChild, SimpleChange } from '@angular/core';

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
  `,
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

describe('ModalComponent', () => {
  afterEach(() => {
    document.body.style.overflow = '';
    TestBed.resetTestingModule();
  });

  describe('Component Initialization', () => {
    let component: ModalComponent;
    let fixture: ComponentFixture<ModalComponent>;

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [ModalComponent],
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
        imports: [TestHostComponent],
      }).compileComponents();

      hostFixture = TestBed.createComponent(TestHostComponent);
      hostComponent = hostFixture.componentInstance;
      hostFixture.detectChanges();
    });

    afterEach(() => {
      hostFixture.destroy();
    });

    it('should accept and display title', fakeAsync(() => {
      hostComponent.visible = true;
      hostComponent.title = 'Custom Title';
      hostFixture.detectChanges();
      tick();

      const modalTitle = document.querySelector('.modal-title');
      expect(modalTitle?.textContent?.trim()).toBe('Custom Title');
    }));

    it('should accept and display subtitle', fakeAsync(() => {
      hostComponent.visible = true;
      hostComponent.subtitle = 'Custom Subtitle';
      hostFixture.detectChanges();
      tick();

      const modalSubtitle = document.querySelector('.modal-subtitle');
      expect(modalSubtitle?.textContent?.trim()).toBe('Custom Subtitle');
    }));

    it('should not display subtitle when empty', fakeAsync(() => {
      hostComponent.visible = true;
      hostComponent.subtitle = '';
      hostFixture.detectChanges();
      tick();

      const modalSubtitle = document.querySelector('.modal-subtitle');
      expect(modalSubtitle).toBeNull();
    }));

    it('should apply custom width via CSS variables', fakeAsync(() => {
      hostComponent.visible = true;
      hostComponent.width = '600px';
      hostFixture.detectChanges();
      tick();

      const wrapper = document.querySelector('.fabui-modal-wrapper') as HTMLElement;
      expect(wrapper?.style.getPropertyValue('--fabui-modal-width')).toBe('600px');
    }));

    it('should apply custom maxWidth via CSS variables', fakeAsync(() => {
      hostComponent.visible = true;
      hostComponent.maxWidth = '95vw';
      hostFixture.detectChanges();
      tick();

      const wrapper = document.querySelector('.fabui-modal-wrapper') as HTMLElement;
      expect(wrapper?.style.getPropertyValue('--fabui-modal-max-width')).toBe('95vw');
    }));

    it('should apply custom maxHeight via CSS variables', fakeAsync(() => {
      hostComponent.visible = true;
      hostComponent.maxHeight = '80vh';
      hostFixture.detectChanges();
      tick();

      const wrapper = document.querySelector('.fabui-modal-wrapper') as HTMLElement;
      expect(wrapper?.style.getPropertyValue('--fabui-modal-max-height')).toBe('80vh');
    }));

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
        imports: [TestHostComponent],
      }).compileComponents();

      hostFixture = TestBed.createComponent(TestHostComponent);
      hostComponent = hostFixture.componentInstance;
      hostFixture.detectChanges();
    });

    afterEach(() => {
      hostFixture.destroy();
    });

    it('should render modal wrapper when visible changes to true', fakeAsync(() => {
      hostComponent.visible = true;
      hostFixture.detectChanges();
      tick();

      const modalWrapper = document.querySelector('.fabui-modal-wrapper');
      expect(modalWrapper).toBeTruthy();
      expect(document.body.contains(modalWrapper)).toBe(true);
    }));

    it('should prevent body scroll when modal opens', fakeAsync(() => {
      hostComponent.visible = true;
      hostFixture.detectChanges();
      tick();

      expect(document.body.style.overflow).toBe('hidden');
    }));

    it('should restore body scroll when modal closes', fakeAsync(() => {
      hostComponent.visible = true;
      hostFixture.detectChanges();
      tick();

      hostComponent.visible = false;
      hostFixture.detectChanges();
      tick();

      expect(document.body.style.overflow).toBe('');
    }));

    it('should not modify overflow if visible property does not change', () => {
      const changes = {
        title: new SimpleChange('Old Title', 'New Title', false),
      };

      const initialOverflow = document.body.style.overflow;
      hostComponent.modalComponent.ngOnChanges(changes);

      expect(document.body.style.overflow).toBe(initialOverflow);
    });
  });

  describe('Content Projection', () => {
    let hostComponent: TestHostComponent;
    let hostFixture: ComponentFixture<TestHostComponent>;

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [TestHostComponent],
      }).compileComponents();

      hostFixture = TestBed.createComponent(TestHostComponent);
      hostComponent = hostFixture.componentInstance;
      hostFixture.detectChanges();
    });

    afterEach(() => {
      hostFixture.destroy();
    });

    it('should project content into modal body', fakeAsync(() => {
      hostComponent.visible = true;
      hostFixture.detectChanges();
      tick();

      const modalContent = document.querySelector('.modal-content');
      expect(modalContent?.textContent?.trim()).toBe('Test Content');
    }));

    it('should project footer content', fakeAsync(() => {
      hostComponent.visible = true;
      hostFixture.detectChanges();
      tick();

      const footerButtons = document.querySelectorAll('.modal-footer-content button');
      expect(footerButtons.length).toBe(2);
      expect(footerButtons[0].textContent?.trim()).toBe('Cancel');
      expect(footerButtons[1].textContent?.trim()).toBe('OK');
    }));
  });

  describe('close() method', () => {
    let component: ModalComponent;

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [ModalComponent],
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

  describe('Close Button', () => {
    let hostComponent: TestHostComponent;
    let hostFixture: ComponentFixture<TestHostComponent>;

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [TestHostComponent],
      }).compileComponents();

      hostFixture = TestBed.createComponent(TestHostComponent);
      hostComponent = hostFixture.componentInstance;
      hostFixture.detectChanges();
    });

    afterEach(() => {
      hostFixture.destroy();
    });

    it('should render close button with aria-label', fakeAsync(() => {
      hostComponent.visible = true;
      hostFixture.detectChanges();
      tick();

      const closeButton = document.querySelector('.modal-close-button') as HTMLButtonElement;
      expect(closeButton).toBeTruthy();
      expect(closeButton.getAttribute('aria-label')).toBe('Close modal');
      expect(closeButton.getAttribute('type')).toBe('button');
    }));

    it('should emit closed event when close button is clicked', fakeAsync(() => {
      hostComponent.visible = true;
      hostFixture.detectChanges();
      tick();

      const closeButton = document.querySelector('.modal-close-button') as HTMLButtonElement;
      closeButton.click();

      expect(hostComponent.onClosed).toHaveBeenCalledTimes(1);
    }));

    it('should render SVG icon in close button', fakeAsync(() => {
      hostComponent.visible = true;
      hostFixture.detectChanges();
      tick();

      const closeButton = document.querySelector('.modal-close-button') as HTMLButtonElement;
      const svg = closeButton.querySelector('svg');

      expect(svg).toBeTruthy();
      expect(svg?.getAttribute('width')).toBe('20');
      expect(svg?.getAttribute('height')).toBe('20');
    }));
  });

  describe('ngOnDestroy', () => {
    let modalComponent: ModalComponent;
    let hostComponent: TestHostComponent;
    let hostFixture: ComponentFixture<TestHostComponent>;

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [TestHostComponent],
      }).compileComponents();

      hostFixture = TestBed.createComponent(TestHostComponent);
      hostComponent = hostFixture.componentInstance;
      hostFixture.detectChanges();
      modalComponent = hostComponent.modalComponent;
    });

    afterEach(() => {
      hostFixture.destroy();
    });

    it('should restore body scroll on destroy', fakeAsync(() => {
      hostComponent.visible = true;
      hostFixture.detectChanges();
      tick();
      expect(document.body.style.overflow).toBe('hidden');

      modalComponent.ngOnDestroy();

      expect(document.body.style.overflow).toBe('');
    }));

    it('should handle destroy when dialog not yet rendered', () => {
      const newComponent = TestBed.createComponent(ModalComponent).componentInstance;

      expect(() => newComponent.ngOnDestroy()).not.toThrow();
    });
  });

  describe('Server-Side Rendering (SSR)', () => {
    let ssrComponent: ModalComponent;
    let ssrFixture: ComponentFixture<ModalComponent>;

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [ModalComponent],
        providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
      }).compileComponents();

      ssrFixture = TestBed.createComponent(ModalComponent);
      ssrComponent = ssrFixture.componentInstance;
      ssrFixture.detectChanges();
    });

    it('should not modify body overflow in server environment when visible becomes true', () => {
      const initialOverflow = document.body.style.overflow;

      ssrComponent.visible = true;
      ssrComponent.ngOnChanges({
        visible: new SimpleChange(false, true, false),
      });

      expect(document.body.style.overflow).toBe(initialOverflow);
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
          visible: new SimpleChange(false, true, false),
        });
      }).not.toThrow();
    });
  });

  describe('Edge Cases', () => {
    let hostComponent: TestHostComponent;
    let hostFixture: ComponentFixture<TestHostComponent>;

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [TestHostComponent],
      }).compileComponents();

      hostFixture = TestBed.createComponent(TestHostComponent);
      hostComponent = hostFixture.componentInstance;
      hostFixture.detectChanges();
    });

    afterEach(() => {
      hostFixture.destroy();
    });

    it('should handle rapid open/close cycles', fakeAsync(() => {
      for (let i = 0; i < 5; i++) {
        hostComponent.visible = true;
        hostFixture.detectChanges();
        tick();

        hostComponent.visible = false;
        hostFixture.detectChanges();
        tick();
      }

      expect(document.body.style.overflow).toBe('');
    }));

    it('should handle ngOnChanges when visible becomes true without errors', () => {
      const bareComponent = TestBed.createComponent(ModalComponent).componentInstance;
      bareComponent.visible = true;

      expect(() => {
        bareComponent.ngOnChanges({
          visible: new SimpleChange(false, true, false),
        });
      }).not.toThrow();
    });

    it('should preserve other body styles when managing overflow', fakeAsync(() => {
      document.body.style.backgroundColor = 'red';

      hostComponent.visible = true;
      hostFixture.detectChanges();
      tick();

      expect(document.body.style.backgroundColor).toBe('red');
      expect(document.body.style.overflow).toBe('hidden');

      hostComponent.visible = false;
      hostFixture.detectChanges();
      tick();

      expect(document.body.style.backgroundColor).toBe('red');
      expect(document.body.style.overflow).toBe('');

      document.body.style.backgroundColor = '';
    }));

    it('should handle multiple modal instances', fakeAsync(() => {
      const secondHostFixture = TestBed.createComponent(TestHostComponent);
      const secondHostComponent = secondHostFixture.componentInstance;
      secondHostFixture.detectChanges();

      hostComponent.visible = true;
      hostFixture.detectChanges();
      tick();

      secondHostComponent.visible = true;
      secondHostFixture.detectChanges();
      tick();

      const modalWrappers = document.querySelectorAll('.fabui-modal-wrapper');
      expect(modalWrappers.length).toBe(2);

      secondHostFixture.destroy();
    }));
  });

  describe('Accessibility', () => {
    let hostComponent: TestHostComponent;
    let hostFixture: ComponentFixture<TestHostComponent>;

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [TestHostComponent],
      }).compileComponents();

      hostFixture = TestBed.createComponent(TestHostComponent);
      hostComponent = hostFixture.componentInstance;
      hostFixture.detectChanges();
    });

    afterEach(() => {
      hostFixture.destroy();
    });

    it('should have proper heading hierarchy', fakeAsync(() => {
      hostComponent.visible = true;
      hostFixture.detectChanges();
      tick();

      const heading = document.querySelector('.modal-title');
      expect(heading?.tagName.toLowerCase()).toBe('h2');
    }));

    it('should have close button with proper aria-label', fakeAsync(() => {
      hostComponent.visible = true;
      hostFixture.detectChanges();
      tick();

      const closeButton = document.querySelector('.modal-close-button');
      expect(closeButton?.getAttribute('aria-label')).toBe('Close modal');
    }));

    it('should have properly typed button elements', fakeAsync(() => {
      hostComponent.visible = true;
      hostFixture.detectChanges();
      tick();

      const closeButton = document.querySelector('.modal-close-button') as HTMLButtonElement;
      expect(closeButton?.getAttribute('type')).toBe('button');
    }));
  });
});
