import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffAuditTrailGridContextMenuDefinition } from './takeoff-audit-trail-grid-context-menu-definition';
import { TakeoffAuditTrailGridToolbarHelperService } from '../helpers/takeoff-audit-trail-grid-toolbar-helper.service';
import { MockService } from 'ng-mocks';

describe('TakeoffAuditTrailGridContextMenuDefinition', () => {
  let service: TakeoffAuditTrailGridContextMenuDefinition;
  let translocoService: TranslocoService;
  let toolbarHelper: TakeoffAuditTrailGridToolbarHelperService;

  const mockSelectedRows: EstimateLineItem[] = [
    { id: '1', estimateId: 'estimate1' } as EstimateLineItem,
    { id: '2', estimateId: 'estimate1' } as EstimateLineItem,
  ];

  beforeEach(() => {
    (toolbarHelper = MockService(TakeoffAuditTrailGridToolbarHelperService)),
      {
        isEditButtonDisabled: jest.fn(),
        allowDuplicate: jest.fn(),
        isReplaceButtonDisabled: jest.fn(),
        allowChangeWorkBreakdown: jest.fn(),
        isLinkButtonDisabled: jest.fn(),
        isUnlinkButtonDisabled: jest.fn(),
        isLinkButtonVisible: jest.fn(),
        isUnlinkButtonVisible: jest.fn(),
      };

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
      providers: [
        TakeoffAuditTrailGridContextMenuDefinition,
        { provide: TakeoffAuditTrailGridToolbarHelperService, useValue: toolbarHelper },
      ],
    });

    service = TestBed.inject(TakeoffAuditTrailGridContextMenuDefinition);
    translocoService = TestBed.inject(TranslocoService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getContextMenuDefinition', () => {
    [false, true].forEach((hasGraphicalTakeoff) => {
      it('should return an array of context menu items without link and unlink when both are not visible', () => {
        jest.spyOn(toolbarHelper, 'isLinkButtonVisible').mockReturnValue(false);
        jest.spyOn(toolbarHelper, 'isUnlinkButtonVisible').mockReturnValue(false);
        const result = service.getContextMenuDefinition(mockSelectedRows, hasGraphicalTakeoff);

        expect(Array.isArray(result)).toBe(true);
        expect(result.length).toBe(7); // Edit, Duplicate, Replace, Separator, ChangeBreakdowns, Separator, Delete
      });
    });

    [false, true].forEach((hasGraphicalTakeoff) => {
      it('should include all menu items in correct order without link and unlink', () => {
        jest.spyOn(toolbarHelper, 'isLinkButtonVisible').mockReturnValue(false);
        jest.spyOn(toolbarHelper, 'isUnlinkButtonVisible').mockReturnValue(false);
        const result = service.getContextMenuDefinition(mockSelectedRows, hasGraphicalTakeoff);

        expect(result[0].id).toBe('menuEdit');
        expect(result[0].action).toBe('edit');

        expect(result[1].id).toBe('menuDuplicate');
        expect(result[1].action).toBe('duplicate');

        expect(result[2].id).toBe('menuReplace');
        expect(result[2].action).toBe('replace');

        expect(result[3].id).toBe('separator');
        expect(result[3].isSeparator).toBe(true);

        expect(result[4].id).toBe('menuChangeBreakdowns');
        expect(result[4].action).toBe('changeBreakdowns');

        expect(result[5].id).toBe('separator');
        expect(result[5].isSeparator).toBe(true);

        expect(result[6].id).toBe('menuDelete');
        expect(result[6].action).toBe('delete');
      });
    });

    describe('menu items structure for graphical takeoff', () => {
      it('should return an array of context menu items with link and unlink when both are visible', () => {
        const hasGraphicalTakeoff = true;
        jest.spyOn(toolbarHelper, 'isLinkButtonVisible').mockReturnValue(true);
        jest.spyOn(toolbarHelper, 'isUnlinkButtonVisible').mockReturnValue(true);
        const result = service.getContextMenuDefinition(mockSelectedRows, hasGraphicalTakeoff);

        expect(Array.isArray(result)).toBe(true);
        expect(result.length).toBe(9); // Edit, Duplicate, Replace, Link, Unlink, Separator, ChangeBreakdowns, Separator, Delete
      });

      it('should include all menu items in correct order with link and unlink', () => {
        const hasGraphicalTakeoff = true;
        jest.spyOn(toolbarHelper, 'isLinkButtonVisible').mockReturnValue(true);
        jest.spyOn(toolbarHelper, 'isUnlinkButtonVisible').mockReturnValue(true);
        const result = service.getContextMenuDefinition(mockSelectedRows, hasGraphicalTakeoff);

        expect(result[0].id).toBe('menuEdit');
        expect(result[0].action).toBe('edit');

        expect(result[1].id).toBe('menuDuplicate');
        expect(result[1].action).toBe('duplicate');

        expect(result[2].id).toBe('menuReplace');
        expect(result[2].action).toBe('replace');

        expect(result[3].id).toBe('menuLink');
        expect(result[3].action).toBe('link');

        expect(result[4].id).toBe('menuUnlink');
        expect(result[4].action).toBe('unlink');

        expect(result[5].id).toBe('separator');
        expect(result[5].isSeparator).toBe(true);

        expect(result[6].id).toBe('menuChangeBreakdowns');
        expect(result[6].action).toBe('changeBreakdowns');

        expect(result[7].id).toBe('separator');
        expect(result[7].isSeparator).toBe(true);

        expect(result[8].id).toBe('menuDelete');
        expect(result[8].action).toBe('delete');
      });

      it('should return an array of context menu items with only link when link is visible', () => {
        const hasGraphicalTakeoff = true;
        jest.spyOn(toolbarHelper, 'isLinkButtonVisible').mockReturnValue(true);
        jest.spyOn(toolbarHelper, 'isUnlinkButtonVisible').mockReturnValue(false);
        const result = service.getContextMenuDefinition(mockSelectedRows, hasGraphicalTakeoff);

        expect(Array.isArray(result)).toBe(true);
        expect(result.length).toBe(8); // Edit, Duplicate, Replace, Link, Separator, ChangeBreakdowns, Separator, Delete
      });

      it('should include all menu items in correct order with only link', () => {
        const hasGraphicalTakeoff = true;
        jest.spyOn(toolbarHelper, 'isLinkButtonVisible').mockReturnValue(true);
        jest.spyOn(toolbarHelper, 'isUnlinkButtonVisible').mockReturnValue(false);
        const result = service.getContextMenuDefinition(mockSelectedRows, hasGraphicalTakeoff);

        expect(result[0].id).toBe('menuEdit');
        expect(result[0].action).toBe('edit');

        expect(result[1].id).toBe('menuDuplicate');
        expect(result[1].action).toBe('duplicate');

        expect(result[2].id).toBe('menuReplace');
        expect(result[2].action).toBe('replace');

        expect(result[3].id).toBe('menuLink');
        expect(result[3].action).toBe('link');

        expect(result[4].id).toBe('separator');
        expect(result[4].isSeparator).toBe(true);

        expect(result[5].id).toBe('menuChangeBreakdowns');
        expect(result[5].action).toBe('changeBreakdowns');

        expect(result[6].id).toBe('separator');
        expect(result[6].isSeparator).toBe(true);

        expect(result[7].id).toBe('menuDelete');
        expect(result[7].action).toBe('delete');
      });

      it('should return an array of context menu items with only unlink when unlink is visible', () => {
        const hasGraphicalTakeoff = true;
        jest.spyOn(toolbarHelper, 'isLinkButtonVisible').mockReturnValue(false);
        jest.spyOn(toolbarHelper, 'isUnlinkButtonVisible').mockReturnValue(true);
        const result = service.getContextMenuDefinition(mockSelectedRows, hasGraphicalTakeoff);

        expect(Array.isArray(result)).toBe(true);
        expect(result.length).toBe(8); // Edit, Duplicate, Replace, Unlink, Separator, ChangeBreakdowns, Separator, Delete
      });

      it('should include all menu items in correct order with only unlink', () => {
        const hasGraphicalTakeoff = true;
        jest.spyOn(toolbarHelper, 'isLinkButtonVisible').mockReturnValue(false);
        jest.spyOn(toolbarHelper, 'isUnlinkButtonVisible').mockReturnValue(true);
        const result = service.getContextMenuDefinition(mockSelectedRows, hasGraphicalTakeoff);

        expect(result[0].id).toBe('menuEdit');
        expect(result[0].action).toBe('edit');

        expect(result[1].id).toBe('menuDuplicate');
        expect(result[1].action).toBe('duplicate');

        expect(result[2].id).toBe('menuReplace');
        expect(result[2].action).toBe('replace');

        expect(result[3].id).toBe('menuUnlink');
        expect(result[3].action).toBe('unlink');

        expect(result[4].id).toBe('separator');
        expect(result[4].isSeparator).toBe(true);

        expect(result[5].id).toBe('menuChangeBreakdowns');
        expect(result[5].action).toBe('changeBreakdowns');

        expect(result[6].id).toBe('separator');
        expect(result[6].isSeparator).toBe(true);

        expect(result[7].id).toBe('menuDelete');
        expect(result[7].action).toBe('delete');
      });
    });

    [true, false].forEach((hasGraphicalTakeoff) => {
      it('should include the edit menu item with correct properties', () => {
        const translatedText = 'Edit';
        jest.spyOn(translocoService, 'translate').mockReturnValue(translatedText);
        jest.spyOn(toolbarHelper, 'isEditButtonDisabled').mockReturnValue(false);

        const result = service.getContextMenuDefinition(mockSelectedRows, hasGraphicalTakeoff);
        const editMenuItem = result.find((item) => item.id === 'menuEdit');

        expect(editMenuItem).toBeDefined();
        expect(editMenuItem.text).toBe(translatedText);
        expect(editMenuItem.action).toBe('edit');
        expect(Array.isArray(editMenuItem.items)).toBe(true);
        expect(editMenuItem.items.length).toBe(0);
        expect(editMenuItem.disabled).toBe(false);
      });
    });

    [true, false].forEach((hasGraphicalTakeoff) => {
      it('should include the duplicate menu item with correct properties', () => {
        const translatedText = 'Duplicate';
        jest.spyOn(translocoService, 'translate').mockReturnValue(translatedText);
        jest.spyOn(toolbarHelper, 'allowDuplicate').mockReturnValue('ValidSelectionForDuplicate');

        const result = service.getContextMenuDefinition(mockSelectedRows, hasGraphicalTakeoff);
        const duplicateMenuItem = result.find((item) => item.id === 'menuDuplicate');

        expect(duplicateMenuItem).toBeDefined();
        expect(duplicateMenuItem.text).toBe(translatedText);
        expect(duplicateMenuItem.action).toBe('duplicate');
        expect(Array.isArray(duplicateMenuItem.items)).toBe(true);
        expect(duplicateMenuItem.items.length).toBe(0);
        expect(duplicateMenuItem.disabled).toBe(false);
      });
    });

    [true, false].forEach((hasGraphicalTakeoff) => {
      it('should include the replace menu item with correct properties', () => {
        const translatedText = 'Replace';
        jest.spyOn(translocoService, 'translate').mockReturnValue(translatedText);
        jest.spyOn(toolbarHelper, 'isReplaceButtonDisabled').mockReturnValue(false);

        const result = service.getContextMenuDefinition(mockSelectedRows, hasGraphicalTakeoff);
        const replaceMenuItem = result.find((item) => item.id === 'menuReplace');

        expect(replaceMenuItem).toBeDefined();
        expect(replaceMenuItem.text).toBe(translatedText);
        expect(replaceMenuItem.action).toBe('replace');
        expect(Array.isArray(replaceMenuItem.items)).toBe(true);
        expect(replaceMenuItem.items.length).toBe(0);
        expect(replaceMenuItem.disabled).toBe(false);
      });
    });

    [true, false].forEach((hasGraphicalTakeoff) => {
      it('should include the change breakdowns menu item with correct properties', () => {
        const translatedText = 'Change Work Breakdowns';
        jest.spyOn(translocoService, 'translate').mockReturnValue(translatedText);
        jest.spyOn(toolbarHelper, 'allowChangeWorkBreakdown').mockReturnValue('ValidSelectionForChangeWorkBreakdown');

        const result = service.getContextMenuDefinition(mockSelectedRows, hasGraphicalTakeoff);
        const changeBreakdownsMenuItem = result.find((item) => item.id === 'menuChangeBreakdowns');

        expect(changeBreakdownsMenuItem).toBeDefined();
        expect(changeBreakdownsMenuItem.text).toBe(translatedText);
        expect(changeBreakdownsMenuItem.action).toBe('changeBreakdowns');
        expect(Array.isArray(changeBreakdownsMenuItem.items)).toBe(true);
        expect(changeBreakdownsMenuItem.items.length).toBe(0);
        expect(changeBreakdownsMenuItem.disabled).toBe(false);
      });
    });

    [true, false].forEach((hasGraphicalTakeoff) => {
      it('should include the delete menu item with correct properties', () => {
        const translatedText = 'Delete';
        jest.spyOn(translocoService, 'translate').mockReturnValue(translatedText);

        const result = service.getContextMenuDefinition(mockSelectedRows, hasGraphicalTakeoff);
        const deleteMenuItem = result.find((item) => item.id === 'menuDelete');

        expect(deleteMenuItem).toBeDefined();
        expect(deleteMenuItem.text).toBe(translatedText);
        expect(deleteMenuItem.action).toBe('delete');
        expect(Array.isArray(deleteMenuItem.items)).toBe(true);
        expect(deleteMenuItem.items.length).toBe(0);
        expect(deleteMenuItem.disabled).toBe(false);
      });
    });

    [true, false].forEach((isLinkButtonDisabled) => {
      it('should include link menu item with correct properties', () => {
        const hasGraphicalTakeoff = true;
        const translatedText = 'Link';
        jest.spyOn(translocoService, 'translate').mockReturnValue(translatedText);
        jest.spyOn(toolbarHelper, 'isLinkButtonVisible').mockReturnValue(true);
        jest.spyOn(toolbarHelper, 'isLinkButtonDisabled').mockReturnValue(isLinkButtonDisabled);

        const result = service.getContextMenuDefinition(mockSelectedRows, hasGraphicalTakeoff);
        const linkMenuItem = result.find((item) => item.id === 'menuLink');

        expect(linkMenuItem).toBeDefined();
        expect(linkMenuItem.text).toBe(translatedText);
        expect(linkMenuItem.action).toBe('link');
        expect(Array.isArray(linkMenuItem.items)).toBe(true);
        expect(linkMenuItem.items.length).toBe(0);
        expect(linkMenuItem.disabled).toBe(isLinkButtonDisabled);
      });
    });

    [true, false].forEach((isUnlinkButtonDisabled) => {
      it('should include unlink menu item with correct properties', () => {
        const hasGraphicalTakeoff = true;
        const translatedText = 'Unlink';
        jest.spyOn(translocoService, 'translate').mockReturnValue(translatedText);
        jest.spyOn(toolbarHelper, 'isUnlinkButtonVisible').mockReturnValue(true);
        jest.spyOn(toolbarHelper, 'isUnlinkButtonDisabled').mockReturnValue(isUnlinkButtonDisabled);

        const result = service.getContextMenuDefinition(mockSelectedRows, hasGraphicalTakeoff);
        const unlinkMenuItem = result.find((item) => item.id === 'menuUnlink');

        expect(unlinkMenuItem).toBeDefined();
        expect(unlinkMenuItem.text).toBe(translatedText);
        expect(unlinkMenuItem.action).toBe('unlink');
        expect(Array.isArray(unlinkMenuItem.items)).toBe(true);
        expect(unlinkMenuItem.items.length).toBe(0);
        expect(unlinkMenuItem.disabled).toBe(isUnlinkButtonDisabled);
      });
    });
  });

  it('should translate all menu item texts', () => {
    const translateSpy = jest.spyOn(translocoService, 'translate');
    jest.spyOn(toolbarHelper, 'isLinkButtonVisible').mockReturnValue(true);
    jest.spyOn(toolbarHelper, 'isUnlinkButtonVisible').mockReturnValue(true);
    service.getContextMenuDefinition(mockSelectedRows, true);

    expect(translateSpy).toHaveBeenCalledWith('edit');
    expect(translateSpy).toHaveBeenCalledWith('estimateTakeoffFeature.duplicateButtonTooltip');
    expect(translateSpy).toHaveBeenCalledWith('estimateTakeoffFeature.replace');
    expect(translateSpy).toHaveBeenCalledWith('estimateTakeoffFeature.changeWorkBreakdowns.contextMenuText');
    expect(translateSpy).toHaveBeenCalledWith('deleteButton');
    expect(translateSpy).toHaveBeenCalledWith('estimateTakeoffFeature.link');
    expect(translateSpy).toHaveBeenCalledWith('estimateTakeoffFeature.unlink');
  });

  describe('menu item disabled states', () => {
    it('should disable delete menu item when no rows selected', () => {
      const result = service.getContextMenuDefinition([], false);
      const deleteMenuItem = result.find((item) => item.id === 'menuDelete');
      expect(deleteMenuItem.disabled).toBe(true);
    });

    it('should disable edit when toolbar helper returns true', () => {
      jest.spyOn(toolbarHelper, 'isEditButtonDisabled').mockReturnValue(true);

      const result = service.getContextMenuDefinition(mockSelectedRows, false);
      const editMenuItem = result.find((item) => item.id === 'menuEdit');

      expect(editMenuItem.disabled).toBe(true);
      expect(toolbarHelper.isEditButtonDisabled).toHaveBeenCalledWith(mockSelectedRows);
    });

    ['InvalidSelectionForDuplicate' as const, 'DisableDuplicateButton' as const].forEach((returnValue) => {
      it(`should disable duplicate when allowDuplicate returns ${returnValue}`, () => {
        jest.spyOn(toolbarHelper, 'allowDuplicate').mockReturnValue(returnValue);

        const result = service.getContextMenuDefinition(mockSelectedRows, false);
        const duplicateMenuItem = result.find((item) => item.id === 'menuDuplicate');

        expect(duplicateMenuItem.disabled).toBe(true);
        expect(toolbarHelper.allowDuplicate).toHaveBeenCalledWith(mockSelectedRows);
      });
    });

    it('should disable replace when toolbar helper returns true', () => {
      jest.spyOn(toolbarHelper, 'isReplaceButtonDisabled').mockReturnValue(true);

      const result = service.getContextMenuDefinition(mockSelectedRows, false);
      const replaceMenuItem = result.find((item) => item.id === 'menuReplace');

      expect(replaceMenuItem.disabled).toBe(true);
      expect(toolbarHelper.isReplaceButtonDisabled).toHaveBeenCalledWith(mockSelectedRows);
    });

    ['InvalidSelectionForChangeWorkBreakdown' as const, 'DisableChangeWorkBreakdownButton' as const].forEach(
      (returnValue) => {
        it(`should disable change breakdowns when allowChangeWorkBreakdown returns ${returnValue}`, () => {
          jest.spyOn(toolbarHelper, 'allowChangeWorkBreakdown').mockReturnValue(returnValue);

          const result = service.getContextMenuDefinition(mockSelectedRows, false);
          const changeBreakdownsMenuItem = result.find((item) => item.id === 'menuChangeBreakdowns');

          expect(changeBreakdownsMenuItem.disabled).toBe(true);
          expect(toolbarHelper.allowChangeWorkBreakdown).toHaveBeenCalledWith(mockSelectedRows);
        });
      }
    );
  });

  describe('separator items', () => {
    it('should create separator items with correct properties', () => {
      const result = service.getContextMenuDefinition(mockSelectedRows, false);

      const separators = result.filter((item) => item.isSeparator);
      expect(separators.length).toBeGreaterThanOrEqual(2);

      separators.forEach((separator) => {
        expect(separator.id).toBe('separator');
        expect(separator.text).toBe('');
        expect(separator.action).toBeNull();
        expect(separator.items).toEqual([]);
        expect(separator.isSeparator).toBe(true);
      });
    });
  });
});
