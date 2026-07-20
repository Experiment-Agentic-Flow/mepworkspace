import { TestBed } from '@angular/core/testing';
import { TooltipProvider } from './tooltip-provider';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { featureScopeName } from '../../../transloco.scope';
import { computed } from '@angular/core';

describe('TooltipProvider', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [TooltipProvider],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(TooltipProvider);
    expect(subject).toBeTruthy();
  });

  [
    [true, 'itemReadonlyTooltip'],
    [false, 'addItem'],
  ].forEach(([isListReadonly, value]: [boolean, string]) => {
    it(`should return ${value} tooltip for adding an item when isListReadonly is ${isListReadonly}`, () => {
      const subject = TestBed.inject(TooltipProvider);
      const tooltip = subject.getAddItemTooltip(computed(() => isListReadonly));
      expect(tooltip).toEqual(`${featureScopeName}.contentListsGrid.toolbar.${value}`);
    });
  });

  [
    [true, true, 'itemReadonlyTooltip'],
    [true, false, 'itemReadonlyTooltip'],
    [false, true, 'createItemDisabledTooltip'],
    [false, false, 'createItem'],
  ].forEach(([isListReadonly, isNewRowActive, value]: [boolean, boolean, string]) => {
    it(`should return ${value} tooltip for creating an item when isListReadonly is ${isListReadonly} and isNewRowActive is ${isNewRowActive}`, () => {
      const subject = TestBed.inject(TooltipProvider);
      const tooltip = subject.getCreateItemTooltip(
        computed(() => isListReadonly),
        isNewRowActive
      );
      expect(tooltip).toEqual(`${featureScopeName}.contentListsGrid.toolbar.${value}`);
    });
  });

  [
    [true, null, true, 'itemReadonlyTooltip'],
    [true, 'id', true, 'itemReadonlyTooltip'],
    [true, null, false, 'itemReadonlyTooltip'],
    [true, 'id', false, 'itemReadonlyTooltip'],
    [false, null, true, 'deleteItemTooltip'],
    [false, 'id', true, 'deleteItemTooltip'],
    [false, null, false, 'deleteItemTooltipDisabled'],
    [false, 'id', false, 'deleteItemTooltip'],
  ].forEach(([isListReadonly, selectedItemId, isNewRowActive, value]: [boolean, any, boolean, string]) => {
    it(`should return ${value} tooltip for creating an item when isListReadonly is ${isListReadonly} and isNewRowActive is ${isNewRowActive}`, () => {
      const subject = TestBed.inject(TooltipProvider);
      const tooltip = subject.getDeleteItemTooltip(
        computed(() => isListReadonly),
        computed(() => selectedItemId),
        isNewRowActive
      );
      expect(tooltip).toEqual(`${featureScopeName}.contentListsGrid.toolbar.${value}`);
    });
  });
});
