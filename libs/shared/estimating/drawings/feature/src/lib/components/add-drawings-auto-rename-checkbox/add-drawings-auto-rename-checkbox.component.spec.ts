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

    describe('onChange handlers', () => {
      it('should update local prefix signal when prefix changes', () => {
        createComponent();

        expect(component.prefix()).toBe('');

        component.onPrefixChange('TEST-PREFIX');

        expect(component.prefix()).toBe('TEST-PREFIX');
      });

      it('should update local suffix signal when suffix changes', () => {
        createComponent();

        expect(component.suffix()).toBe('');

        component.onSuffixChange('-TEST-SUFFIX');

        expect(component.suffix()).toBe('-TEST-SUFFIX');
      });

      it('should preserve leading and trailing whitespace in prefix', () => {
        createComponent();
        component.onPrefixChange('  SPACES  ');

        expect(component.prefix()).toBe('  SPACES  ');
      });

      it('should preserve leading and trailing whitespace in suffix', () => {
        createComponent();
        component.onSuffixChange('  SPACES  ');

        expect(component.suffix()).toBe('  SPACES  ');
      });
    });

    describe('getAutoRenameValues', () => {
      it('should return current prefix and suffix values', () => {
        createComponent();
        component.prefix.set('TEST-PREFIX');
        component.suffix.set('-TEST-SUFFIX');

        const result = component.getAutoRenameValues();

        expect(result).toEqual({
          prefix: 'TEST-PREFIX',
          suffix: '-TEST-SUFFIX'
        });
      });
    });

    describe('clear', () => {
      it('should reset prefix and suffix to empty strings', () => {
        createComponent();
        component.prefix.set('TEST-PREFIX');
        component.suffix.set('-TEST-SUFFIX');

        component.clear();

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
    });
  });
});
