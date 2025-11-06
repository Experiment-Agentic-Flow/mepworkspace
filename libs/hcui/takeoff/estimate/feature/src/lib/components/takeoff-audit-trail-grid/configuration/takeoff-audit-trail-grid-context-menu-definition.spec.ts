import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffAuditTrailGridContextMenuDefinition } from './takeoff-audit-trail-grid-context-menu-definition';
import { TakeoffAuditTrailGridToolbarHelperService } from '../helpers/takeoff-audit-trail-grid-toolbar-helper.service';

describe('TakeoffAuditTrailGridContextMenuDefinition', () => {
  let service: TakeoffAuditTrailGridContextMenuDefinition;
  let translocoService: TranslocoService;
  let toolbarHelper: TakeoffAuditTrailGridToolbarHelperService;

  const mockSelectedRows: EstimateLineItem[] = [
    { id: '1', estimateId: 'estimate1' } as EstimateLineItem,
    { id: '2', estimateId: 'estimate1' } as EstimateLineItem,
  ];

  beforeEach(() => {
    const toolbarHelperMock = {
      isEditButtonDisabled: jest.fn().mockReturnValue(false),
      allowDuplicate: jest.fn().mockReturnValue('ValidSelectionForDuplicate'),
      isReplaceButtonDisabled: jest.fn().mockReturnValue(false),
      allowChangeWorkBreakdown: jest.fn().mockReturnValue('ValidSelectionForChangeWorkBreakdown'),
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
        { provide: TakeoffAuditTrailGridToolbarHelperService, useValue: toolbarHelperMock },
      ],
    });

    service = TestBed.inject(TakeoffAuditTrailGridContextMenuDefinition);
    translocoService = TestBed.inject(TranslocoService);
    toolbarHelper = TestBed.inject(TakeoffAuditTrailGridToolbarHelperService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getContextMenuDefinition', () => {
    it('should return an array of context menu items', () => {
      const result = service.getContextMenuDefinition(mockSelectedRows);
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBe(7);
    });

    it('should include all menu items in correct order', () => {
      const result = service.getContextMenuDefinition(mockSelectedRows);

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

    it('should include the edit menu item with correct properties', () => {
      const translatedText = 'Edit';
      jest.spyOn(translocoService, 'translate').mockReturnValue(translatedText);

      const result = service.getContextMenuDefinition(mockSelectedRows);
      const editMenuItem = result[0];

      expect(editMenuItem.id).toBe('menuEdit');
      expect(editMenuItem.text).toBe(translatedText);
      expect(editMenuItem.action).toBe('edit');
      expect(Array.isArray(editMenuItem.items)).toBe(true);
      expect(editMenuItem.items.length).toBe(0);
      expect(editMenuItem.disabled).toBe(false);
    });

    it('should include the duplicate menu item with correct properties', () => {
      const translatedText = 'Duplicate';
      jest.spyOn(translocoService, 'translate').mockReturnValue(translatedText);

      const result = service.getContextMenuDefinition(mockSelectedRows);
      const duplicateMenuItem = result[1];

      expect(duplicateMenuItem.id).toBe('menuDuplicate');
      expect(duplicateMenuItem.text).toBe(translatedText);
      expect(duplicateMenuItem.action).toBe('duplicate');
      expect(Array.isArray(duplicateMenuItem.items)).toBe(true);
      expect(duplicateMenuItem.items.length).toBe(0);
      expect(duplicateMenuItem.disabled).toBe(false);
    });

    it('should include the replace menu item with correct properties', () => {
      const translatedText = 'Replace';
      jest.spyOn(translocoService, 'translate').mockReturnValue(translatedText);

      const result = service.getContextMenuDefinition(mockSelectedRows);
      const replaceMenuItem = result[2];

      expect(replaceMenuItem.id).toBe('menuReplace');
      expect(replaceMenuItem.text).toBe(translatedText);
      expect(replaceMenuItem.action).toBe('replace');
      expect(Array.isArray(replaceMenuItem.items)).toBe(true);
      expect(replaceMenuItem.items.length).toBe(0);
      expect(replaceMenuItem.disabled).toBe(false);
    });

    it('should include the change breakdowns menu item with correct properties', () => {
      const translatedText = 'Change Work Breakdowns';
      jest.spyOn(translocoService, 'translate').mockReturnValue(translatedText);

      const result = service.getContextMenuDefinition(mockSelectedRows);
      const changeBreakdownsMenuItem = result[4];

      expect(changeBreakdownsMenuItem.id).toBe('menuChangeBreakdowns');
      expect(changeBreakdownsMenuItem.text).toBe(translatedText);
      expect(changeBreakdownsMenuItem.action).toBe('changeBreakdowns');
      expect(Array.isArray(changeBreakdownsMenuItem.items)).toBe(true);
      expect(changeBreakdownsMenuItem.items.length).toBe(0);
      expect(changeBreakdownsMenuItem.disabled).toBe(false);
    });

    it('should include the delete menu item with correct properties', () => {
      const translatedText = 'Delete';
      jest.spyOn(translocoService, 'translate').mockReturnValue(translatedText);

      const result = service.getContextMenuDefinition(mockSelectedRows);
      const deleteMenuItem = result[6];

      expect(deleteMenuItem.id).toBe('menuDelete');
      expect(deleteMenuItem.text).toBe(translatedText);
      expect(deleteMenuItem.action).toBe('delete');
      expect(Array.isArray(deleteMenuItem.items)).toBe(true);
      expect(deleteMenuItem.items.length).toBe(0);
      expect(deleteMenuItem.disabled).toBe(false);
    });

    it('should translate all menu item texts', () => {
      const translateSpy = jest.spyOn(translocoService, 'translate');
      service.getContextMenuDefinition(mockSelectedRows);

      expect(translateSpy).toHaveBeenCalledWith('edit');
      expect(translateSpy).toHaveBeenCalledWith('estimateTakeoffFeature.duplicateButtonTooltip');
      expect(translateSpy).toHaveBeenCalledWith('estimateTakeoffFeature.replace');
      expect(translateSpy).toHaveBeenCalledWith('estimateTakeoffFeature.changeWorkBreakdowns.contextMenuText');
      expect(translateSpy).toHaveBeenCalledWith('deleteButton');
    });
  });

  describe('menu item disabled states', () => {
    it('should disable delete menu item when no rows selected', () => {
      const result = service.getContextMenuDefinition([]);
      const deleteMenuItem = result[6];
      expect(deleteMenuItem.disabled).toBe(true);
    });

    it('should disable edit when toolbar helper returns true', () => {
      jest.spyOn(toolbarHelper, 'isEditButtonDisabled').mockReturnValue(true);

      const result = service.getContextMenuDefinition(mockSelectedRows);
      const editMenuItem = result[0];

      expect(editMenuItem.disabled).toBe(true);
      expect(toolbarHelper.isEditButtonDisabled).toHaveBeenCalledWith(mockSelectedRows);
    });

    it('should disable duplicate when validation fails', () => {
      jest.spyOn(toolbarHelper, 'allowDuplicate').mockReturnValue('InvalidSelectionForDuplicate');

      const result = service.getContextMenuDefinition(mockSelectedRows);
      const duplicateMenuItem = result[1];

      expect(duplicateMenuItem.disabled).toBe(true);
      expect(toolbarHelper.allowDuplicate).toHaveBeenCalledWith(mockSelectedRows);
    });

    it('should disable replace when toolbar helper returns true', () => {
      jest.spyOn(toolbarHelper, 'isReplaceButtonDisabled').mockReturnValue(true);

      const result = service.getContextMenuDefinition(mockSelectedRows);
      const replaceMenuItem = result[2];

      expect(replaceMenuItem.disabled).toBe(true);
      expect(toolbarHelper.isReplaceButtonDisabled).toHaveBeenCalledWith(mockSelectedRows);
    });

    it('should disable change breakdowns when validation fails', () => {
      jest.spyOn(toolbarHelper, 'allowChangeWorkBreakdown').mockReturnValue('InvalidSelectionForChangeWorkBreakdown');

      const result = service.getContextMenuDefinition(mockSelectedRows);
      const changeBreakdownsMenuItem = result[4];

      expect(changeBreakdownsMenuItem.disabled).toBe(true);
      expect(toolbarHelper.allowChangeWorkBreakdown).toHaveBeenCalledWith(mockSelectedRows);
    });
  });

  describe('separator items', () => {
    it('should create separator items with correct properties', () => {
      const result = service.getContextMenuDefinition(mockSelectedRows);

      const separator1 = result[3];
      expect(separator1.id).toBe('separator');
      expect(separator1.text).toBe('');
      expect(separator1.action).toBeNull();
      expect(separator1.items).toEqual([]);
      expect(separator1.isSeparator).toBe(true);

      const separator2 = result[5];
      expect(separator2.id).toBe('separator');
      expect(separator2.text).toBe('');
      expect(separator2.action).toBeNull();
      expect(separator2.items).toEqual([]);
      expect(separator2.isSeparator).toBe(true);
    });
  });
});
