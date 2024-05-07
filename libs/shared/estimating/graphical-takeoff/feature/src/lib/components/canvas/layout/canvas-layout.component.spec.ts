import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CanvasLayoutComponent, SIZES_STORAGE_KEY } from './canvas-layout.component';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { IOutputData, SplitAreaDirective, SplitComponent } from 'angular-split';

describe('CanvasLayoutComponent', () => {
  let localStorageService: LocalStorageService;

  beforeEach(() => {
    const localStoreMock: Record<string, any> = {};
    localStorageService = MockService(LocalStorageService, {
      get: jasmine.createSpy().and.callFake((key: string) => localStoreMock[key]),
      set: jasmine.createSpy().and.callFake((key: string, value: any) => (localStoreMock[key] = value)),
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
      localStorageService.set(SIZES_STORAGE_KEY, [40, 60]);

      createComponent();

      expect(component.sizes).toEqual([40, 60]);
    });

    it('should set default sizes if not available in local storage', () => {
      createComponent();

      expect(component.sizes).toEqual([14, 86]);
    });
  });

  describe('onLeftPanelCloseClick', () => {
    it('should emit leftPanelClose', () => {
      createComponent();
      spyOn(component.leftPanelClose, 'emit');

      component.onLeftPanelCloseClick();

      expect(component.leftPanelClose.emit).toHaveBeenCalled();
    });
  });

  describe('onDragEnd', () => {
    it('should remember sizes and save to local storage', () => {
      createComponent();
      const dragEndData = { sizes: [10, 90] } as IOutputData;

      component.onDragEnd(dragEndData);

      expect(component.sizes).toEqual([10, 90]);
      expect(localStorageService.get(SIZES_STORAGE_KEY)).toEqual([10, 90]);
    });
  });
});
