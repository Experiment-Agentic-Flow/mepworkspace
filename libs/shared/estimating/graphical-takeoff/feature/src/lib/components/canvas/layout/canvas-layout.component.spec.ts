import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { IOutputData, SplitAreaDirective, SplitComponent } from 'angular-split';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { CanvasLayoutComponent, SIZES_STORAGE_KEY } from './canvas-layout.component';

describe('CanvasLayoutComponent', () => {
  let localStorageService: LocalStorageService;

  beforeEach(() => {
    const localStoreMock: Record<string, any> = {};
    localStorageService = MockService(LocalStorageService, {
      get: jest.fn().mockImplementation((key: string) => localStoreMock[key]),
      set: jest.fn().mockImplementation((key: string, value: any) => (localStoreMock[key] = value)),
    });

    TestBed.configureTestingModule({
      declarations: [CanvasLayoutComponent, MockComponent(SplitComponent), MockDirective(SplitAreaDirective)],
      providers: [
        {
          provide: LocalStorageService,
          useValue: localStorageService,
        },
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
    it('should get sizes from local storage if available', () => {
      localStorageService.set(SIZES_STORAGE_KEY, [300, '*']);

      createComponent();

      expect(component.sizes).toEqual([300, '*']);
    });

    it('should set default sizes if not available in local storage', () => {
      createComponent();

      expect(component.sizes).toEqual([225, '*']);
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

  describe('onDragEnd', () => {
    it('should remember sizes and save to local storage', () => {
      createComponent();
      const dragEndData = { sizes: [500, '*'] } as IOutputData;

      component.onDragEnd(dragEndData);

      expect(component.sizes).toEqual([500, '*']);
      expect(localStorageService.get(SIZES_STORAGE_KEY)).toEqual([500, '*']);
    });
  });

  describe('ngAfterViewInit', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should set hasContentBottomCanvasPanelContainer to true if there are children', async () => {
      createComponent();
      component.bottomCanvasPanelContainer = { nativeElement: { children: [{}] } } as any;

      component.ngAfterViewInit();

      await jest.runAllTimersAsync();

      expect(component.hasContentBottomCanvasPanelContainer).toBe(true);
    });

    it('should set hasContentBottomCanvasPanelContainer to false if there are no children', async () => {
      createComponent();
      component.bottomCanvasPanelContainer = { nativeElement: { children: [] } } as any;

      component.ngAfterViewInit();

      await jest.runAllTimersAsync();

      expect(component.hasContentBottomCanvasPanelContainer).toBe(false);
    });
  });
});
