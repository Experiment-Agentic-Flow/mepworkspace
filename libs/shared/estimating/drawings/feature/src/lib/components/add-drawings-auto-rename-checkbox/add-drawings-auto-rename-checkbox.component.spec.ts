import { provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { SvgIconComponent } from 'angular-svg-icon';
import { DxTooltipModule } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';
import { AddDrawingsAutoRenameCheckboxComponent } from './add-drawings-auto-rename-checkbox.component';

describe('AddDrawingsAutoRenameCheckboxComponent', () => {
  let component: AddDrawingsAutoRenameCheckboxComponent;
  let fixture: ComponentFixture<AddDrawingsAutoRenameCheckboxComponent>;
  let drawingsFacade: DrawingsFacade;
  let isAutoRenameEnabledSignal: any;

  beforeEach(async () => {
    isAutoRenameEnabledSignal = signal(true);

    drawingsFacade = MockService(DrawingsFacade, {
      isAutoRenameEnabled: isAutoRenameEnabledSignal,
      setDrawingsAutoRenameCheckbox: jest.fn(),
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              drawingsFeature: {
                takeoff: {
                  drawingPopup: {
                    autoRenameDrawings: 'Automatically rename drawing(s)',
                    autoRenameDrawingsTooltip: 'Tooltip text',
                    prefix: 'Prefix',
                    suffix: 'Suffix',
                    previewLabel: 'Preview:',
                    drawingNamePreview: 'drawing name',
                  },
                },
              },
            },
          },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        DxTooltipModule,
      ],
      declarations: [MockComponent(SvgIconComponent)],
      providers: [{ provide: DrawingsFacade, useValue: drawingsFacade }, provideZoneChangeDetection()],
    })

      .compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(AddDrawingsAutoRenameCheckboxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('onAutoRenameDrawingsChange', () => {
    it('should initialize the checkbox', () => {
      const e = { target: { checked: false } as HTMLInputElement as EventTarget } as Event;

      createComponent().onAutoRenameDrawingsChange(e);

      expect(drawingsFacade.setDrawingsAutoRenameCheckbox).toHaveBeenCalledWith(false);
    });
  });

  describe('Prefix/Suffix functionality', () => {
    describe('showPreview computed', () => {
      it('should return false when auto-rename is disabled', () => {
        isAutoRenameEnabledSignal.set(false);
        fixture = TestBed.createComponent(AddDrawingsAutoRenameCheckboxComponent);
        component = fixture.componentInstance;
        component.prefix.set('PREFIX');

        expect(component.showPreview()).toBeFalsy();
      });

      it('should return false when both prefix and suffix are empty', () => {
        isAutoRenameEnabledSignal.set(true);
        fixture = TestBed.createComponent(AddDrawingsAutoRenameCheckboxComponent);
        component = fixture.componentInstance;

        expect(component.showPreview()).toBeFalsy();
      });

      it('should return true when only prefix is provided', () => {
        isAutoRenameEnabledSignal.set(true);
        fixture = TestBed.createComponent(AddDrawingsAutoRenameCheckboxComponent);
        component = fixture.componentInstance;
        component.prefix.set('REV-A ');

        expect(component.showPreview()).toBeTruthy();
      });

      it('should return true when only suffix is provided', () => {
        isAutoRenameEnabledSignal.set(true);
        fixture = TestBed.createComponent(AddDrawingsAutoRenameCheckboxComponent);
        component = fixture.componentInstance;
        component.suffix.set(' -DRAFT');

        expect(component.showPreview()).toBeTruthy();
      });

      it('should return true when both prefix and suffix are provided', () => {
        isAutoRenameEnabledSignal.set(true);
        fixture = TestBed.createComponent(AddDrawingsAutoRenameCheckboxComponent);
        component = fixture.componentInstance;
        component.prefix.set('REV-A ');
        component.suffix.set(' -DRAFT');

        expect(component.showPreview()).toBeTruthy();
      });
    });

    describe('prefix and suffix signals', () => {
      it('should update prefix signal when set', () => {
        createComponent();

        expect(component.prefix()).toBe('');

        component.prefix.set('TEST-PREFIX');

        expect(component.prefix()).toBe('TEST-PREFIX');
      });

      it('should update suffix signal when set', () => {
        createComponent();

        expect(component.suffix()).toBe('');

        component.suffix.set('-TEST-SUFFIX');

        expect(component.suffix()).toBe('-TEST-SUFFIX');
      });

      it('should preserve leading and trailing whitespace in prefix', () => {
        createComponent();
        component.prefix.set('  SPACES  ');

        expect(component.prefix()).toBe('  SPACES  ');
      });

      it('should preserve leading and trailing whitespace in suffix', () => {
        createComponent();
        component.suffix.set('  SPACES  ');

        expect(component.suffix()).toBe('  SPACES  ');
      });

      it('should allow reading prefix and suffix values', () => {
        createComponent();
        component.prefix.set('TEST-PREFIX');
        component.suffix.set('-TEST-SUFFIX');

        expect(component.prefix()).toBe('TEST-PREFIX');
        expect(component.suffix()).toBe('-TEST-SUFFIX');
      });

      it('should allow resetting prefix and suffix to empty strings', () => {
        createComponent();
        component.prefix.set('TEST-PREFIX');
        component.suffix.set('-TEST-SUFFIX');

        component.prefix.set('');
        component.suffix.set('');

        expect(component.prefix()).toBe('');
        expect(component.suffix()).toBe('');
      });
    });

    describe('onAutoRenameDrawingsChange', () => {
      it('should clear prefix and suffix when unchecked', () => {
        createComponent();
        component.prefix.set('TEST-PREFIX');
        component.suffix.set('-TEST-SUFFIX');

        const e = { target: { checked: false } as HTMLInputElement as EventTarget } as Event;
        component.onAutoRenameDrawingsChange(e);

        expect(component.prefix()).toBe('');
        expect(component.suffix()).toBe('');
      });

      it('should not clear prefix and suffix when checked', () => {
        createComponent();
        component.prefix.set('TEST-PREFIX');
        component.suffix.set('-TEST-SUFFIX');

        const e = { target: { checked: true } as HTMLInputElement as EventTarget } as Event;
        component.onAutoRenameDrawingsChange(e);

        expect(drawingsFacade.setDrawingsAutoRenameCheckbox).toHaveBeenCalledWith(true);
        expect(component.prefix()).toBe('TEST-PREFIX');
        expect(component.suffix()).toBe('-TEST-SUFFIX');
      });
    });

    describe('updatePrefix', () => {
      it('should update prefix signal', () => {
        createComponent();
        expect(component.prefix()).toBe('');

        component.updatePrefix('NEW_PREFIX');

        expect(component.prefix()).toBe('NEW_PREFIX');
      });

      it('should update prefix to empty string', () => {
        createComponent();
        component.prefix.set('OLD_PREFIX');

        component.updatePrefix('');

        expect(component.prefix()).toBe('');
      });
    });

    describe('updateSuffix', () => {
      it('should update suffix signal', () => {
        createComponent();
        expect(component.suffix()).toBe('');

        component.updateSuffix('_NEW_SUFFIX');

        expect(component.suffix()).toBe('_NEW_SUFFIX');
      });

      it('should update suffix to empty string', () => {
        createComponent();
        component.suffix.set('_OLD_SUFFIX');

        component.updateSuffix('');

        expect(component.suffix()).toBe('');
      });
    });
  });
});
