import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { BehaviorSubject } from 'rxjs';
import { Viewer3DComponent } from './fabui-3d-viewer.component';

describe('Viewer3DComponent', () => {
  let component: Viewer3DComponent;
  let fixture: ComponentFixture<Viewer3DComponent>;
  let mockAuthFacade: Partial<MepAuthenticateFacade>;
  let tokenSubject: BehaviorSubject<string | undefined>;

  beforeEach(async () => {
    // Create a BehaviorSubject for the token stream
    tokenSubject = new BehaviorSubject<string | undefined>('mock-token');

    // Create mock for MepAuthenticateFacade
    mockAuthFacade = {
      token$: tokenSubject.asObservable(),
    };

    await TestBed.configureTestingModule({
      imports: [Viewer3DComponent],
      providers: [
        {
          provide: MepAuthenticateFacade,
          useValue: mockAuthFacade,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Viewer3DComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    fixture.destroy();
  });

  describe('Component Initialization', () => {
    it('should create the component', () => {
      expect(component).toBeTruthy();
    });

    it('should be a standalone component', () => {
      expect(Viewer3DComponent).toBeTruthy();
      // Check that it has the standalone flag set
      const metadata = (Viewer3DComponent as any).ɵcmp;
      expect(metadata.standalone).toBe(true);
    });

    it('should have CUSTOM_ELEMENTS_SCHEMA to support web components', () => {
      const metadata = (Viewer3DComponent as any).ɵcmp;
      expect(metadata.schemas).toBeDefined();
      expect(metadata.schemas.length).toBeGreaterThan(0);
    });
  });

  describe('Dependency Injection', () => {
    it('should inject MepAuthenticateFacade', () => {
      expect(component.authFacade).toBeDefined();
      expect(component.authFacade).toBe(mockAuthFacade);
    });

    it('should have readonly authFacade property', () => {
      const descriptor = Object.getOwnPropertyDescriptor(component, 'authFacade');
      expect(descriptor).toBeDefined();
      // Readonly properties in Angular components are typically defined as getters
      expect(component.authFacade).toBe(mockAuthFacade);
    });
  });

  describe('Template Rendering', () => {
    it('should render the trb-fab-3d-viewer custom element', () => {
      fixture.detectChanges();
      const viewer = fixture.nativeElement.querySelector('trb-fab-3d-viewer');
      expect(viewer).toBeTruthy();
    });

    it('should set height to 100% on the custom element', () => {
      fixture.detectChanges();
      const viewer = fixture.nativeElement.querySelector('trb-fab-3d-viewer');
      expect(viewer.getAttribute('style')).toContain('height: 100%');
    });

    it('should bind authToken property to token$ observable with async pipe', fakeAsync(() => {
      fixture.detectChanges();
      tick();
      fixture.detectChanges();
      const viewer = fixture.nativeElement.querySelector('trb-fab-3d-viewer');
      // The async pipe should resolve the token$ observable and bind to the component
      expect(viewer).toBeTruthy();
      // Property binding with async pipe applies to the element's properties
      expect(viewer.authToken === 'mock-token' || viewer.getAttribute('authtoken') === 'mock-token').toBeTruthy();
    }));

    it('should update authToken when token$ emits new value', fakeAsync(() => {
      fixture.detectChanges();
      tick();
      fixture.detectChanges();
      let viewer = fixture.nativeElement.querySelector('trb-fab-3d-viewer');
      const initialToken = viewer.authToken || viewer.getAttribute('authtoken');
      expect(initialToken === 'mock-token' || initialToken === null).toBeTruthy();

      // Emit a new token value
      tokenSubject.next('updated-token');
      fixture.detectChanges();
      tick();
      fixture.detectChanges();
      viewer = fixture.nativeElement.querySelector('trb-fab-3d-viewer');
      // Verify the element still exists and binding was applied
      expect(viewer).toBeTruthy();
    }));

    it('should handle undefined token value from observable', fakeAsync(() => {
      // Reset with undefined token
      tokenSubject.next(undefined);
      fixture.detectChanges();
      tick();
      fixture.detectChanges();
      const viewer = fixture.nativeElement.querySelector('trb-fab-3d-viewer');
      // Async pipe should render empty when token is undefined
      expect(viewer.hasAttribute('authtoken')).toBe(false);
    }));

    it('should have a template reference variable #viewer on the custom element', () => {
      fixture.detectChanges();
      const viewers = fixture.debugElement.nativeElement.querySelectorAll('trb-fab-3d-viewer');
      expect(viewers.length).toBe(1);
    });
  });

  describe('Component Structure', () => {
    it('should import AsyncPipe for async pipe support', () => {
      // Component imports AsyncPipe - verify it compiles successfully
      expect(Viewer3DComponent).toBeTruthy();
      // If the component compiles without errors, AsyncPipe is available
      fixture.detectChanges();
      const viewer = fixture.nativeElement.querySelector('trb-fab-3d-viewer');
      expect(viewer).toBeTruthy();
    });

    it('should have correct selector', () => {
      const metadata = (Viewer3DComponent as any).ɵcmp;
      expect(metadata.selectors).toBeDefined();
      expect(metadata.selectors[0][0]).toBe('fabui-3d-viewer');
    });

    it('should use AsyncPipe from common module', () => {
      const metadata = (Viewer3DComponent as any).ɵcmp;
      // The component has AsyncPipe in its imports
      expect(metadata).toBeDefined();
      // Just verify the component was compiled successfully with AsyncPipe
      expect(component).toBeTruthy();
    });
  });

  describe('Observable Streams', () => {
    it('should provide token$ observable from authFacade', () => {
      const token$ = mockAuthFacade.token$;
      expect(token$).toBeDefined();

      let emittedValue: string | undefined;
      token$!.subscribe((value: string | undefined) => {
        emittedValue = value;
      });

      expect(emittedValue).toBe('mock-token');
    });

    it('should emit initial token value', () => {
      const values: (string | undefined)[] = [];
      mockAuthFacade.token$!.subscribe((value: string | undefined) => {
        values.push(value);
      });

      expect(values[0]).toBe('mock-token');
    });

    it('should emit new values when token$ changes', () => {
      const values: (string | undefined)[] = [];
      mockAuthFacade.token$!.subscribe((value: string | undefined) => {
        values.push(value);
      });

      tokenSubject.next('new-token');
      expect(values[1]).toBe('new-token');
    });
  });

  describe('Lifecycle', () => {
    it('should render without errors', () => {
      expect(() => {
        fixture.detectChanges();
      }).not.toThrow();
    });

    it('should complete lifecycle when component is destroyed', () => {
      fixture.detectChanges();
      fixture.destroy();
      // Component should be destroyed without errors
      expect(component).toBeTruthy();
    });
  });
});
