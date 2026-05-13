import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { AISymbolClass } from '@hcworkspace/shared/estimating/autocount/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { MockModule, MockService } from 'ng-mocks';
import { AiSymbolsMergeClassesPopupComponent } from './ai-symbols-merge-classes-popup.component';

validateDevExtremeLicense();

describe('AiSymbolsMergeClassesPopupComponent', () => {
  let component: AiSymbolsMergeClassesPopupComponent;
  let fixture: ComponentFixture<AiSymbolsMergeClassesPopupComponent>;
  let autocountApi: AutocountApi;

  const classesToMerge: AISymbolClass[] = [
    {
      category: 'Fixtures' as never,
      name: 'Lighting',
      symbols: [
        { id: 'symbol-1', name: 'Light 1', category: 'Fixtures' as never, iconUrl: '1' },
        { id: 'symbol-2', name: 'Light 2', category: 'Fixtures' as never, iconUrl: '2' },
      ],
    },
    {
      category: 'Fixtures' as never,
      name: 'Power',
      symbols: [{ id: 'symbol-3', name: 'Power 1', category: 'Fixtures' as never, iconUrl: '3' }],
    },
  ];

  beforeEach(async () => {
    autocountApi = MockService(AutocountApi, {
      patchAISymbols: jest.fn(),
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        AiSymbolsMergeClassesPopupComponent,
        MockModule(DxPopupModule),
      ],
      providers: [{ provide: AutocountApi, useValue: autocountApi }, provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = undefined;
    component = undefined;
  });

  function createComponent(inputClasses: AISymbolClass[] = classesToMerge) {
    fixture = TestBed.createComponent(AiSymbolsMergeClassesPopupComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('classesToMerge', inputClasses);
    fixture.detectChanges();

    return component;
  }

  it('should create when classes are provided', () => {
    createComponent();

    expect(component).toBeTruthy();
  });

  it('should select the first class when classesToMerge has values', () => {
    createComponent();

    expect(component.selectedOption()).toBe('Lighting');
    expect(component.isOtherSelected()).toBe(false);
    expect(component.mergedClassName()).toBe('Lighting');
    expect(component.isValid()).toBe(true);
  });

  it('should keep selected option empty when classesToMerge is empty', () => {
    createComponent([]);

    expect(component.selectedOption()).toBe('');
    expect(component.mergedClassName()).toBe('');
    expect(component.isValid()).toBe(false);
  });

  it('should not reset selected option when classes input changes and selection already exists', () => {
    createComponent();

    component.selectedOption.set('Power');
    fixture.componentRef.setInput('classesToMerge', [
      ...classesToMerge,
      {
        category: 'Fixtures' as never,
        name: 'Controls',
        symbols: [{ id: 'symbol-4', name: 'Control 1', category: 'Fixtures' as never, iconUrl: '4' }],
      },
    ]);
    fixture.detectChanges();

    expect(component.selectedOption()).toBe('Power');
  });

  it('should use trimmed other class name when Other is selected', () => {
    createComponent();

    component.selectedOption.set(component.otherOptionValue);
    component.otherClassName.set('  Combined class  ');

    expect(component.isOtherSelected()).toBe(true);
    expect(component.mergedClassName()).toBe('Combined class');
    expect(component.isValid()).toBe(true);
  });

  it('should scroll the other input into view when Other is selected', async () => {
    createComponent();
    const scrollIntoView = jest.fn();
    const inputPrototypeOriginal = HTMLInputElement.prototype.scrollIntoView;
    HTMLInputElement.prototype.scrollIntoView = scrollIntoView;

    try {
      component.selectedOption.set(component.otherOptionValue);
      fixture.detectChanges();
      await fixture.whenStable();

      expect(scrollIntoView).toHaveBeenCalledWith({
        block: 'nearest',
        behavior: 'smooth',
      });
    } finally {
      HTMLInputElement.prototype.scrollIntoView = inputPrototypeOriginal;
    }
  });

  it('should not merge when Other is selected and the custom name is empty', () => {
    createComponent();
    jest.spyOn(component.onClose, 'emit');

    component.selectedOption.set(component.otherOptionValue);
    component.otherClassName.set('   ');

    component.merge();

    expect(component.isValid()).toBe(false);
    expect(autocountApi.patchAISymbols).not.toHaveBeenCalled();
    expect(component.onClose.emit).not.toHaveBeenCalled();
  });

  it('should merge all symbol ids and emit close when merge is valid', () => {
    createComponent();
    jest.spyOn(component.onClose, 'emit');

    component.selectedOption.set(component.otherOptionValue);
    component.otherClassName.set('Merged fixtures');

    component.merge();

    expect(autocountApi.patchAISymbols).toHaveBeenCalledWith({
      symbolsIds: ['symbol-1', 'symbol-2', 'symbol-3'],
      name: 'Merged fixtures',
    });
    expect(component.onClose.emit).toHaveBeenCalledTimes(1);
  });

  it('should emit close when close is called', () => {
    createComponent();
    jest.spyOn(component.onClose, 'emit');

    component.close();

    expect(component.onClose.emit).toHaveBeenCalledTimes(1);
  });

  it('should remove dx-popup-normal class when content is ready', () => {
    createComponent();
    const remove = jest.fn();
    const event = {
      component: {
        content: () => ({
          parentElement: {
            classList: {
              remove,
            },
          },
        }),
      },
    };

    component.onContentReady(event);

    expect(remove).toHaveBeenCalledWith('dx-popup-normal');
  });
});
