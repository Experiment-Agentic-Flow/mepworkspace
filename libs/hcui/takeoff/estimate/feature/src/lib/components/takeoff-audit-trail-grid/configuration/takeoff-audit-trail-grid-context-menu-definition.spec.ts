import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TakeoffAuditTrailGridContextMenuDefinition } from './takeoff-audit-trail-grid-context-menu-definition';

describe('TakeoffAuditTrailGridContextMenuDefinition', () => {
  let service: TakeoffAuditTrailGridContextMenuDefinition;
  let translocoService: TranslocoService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
      ],
      providers: [
        TakeoffAuditTrailGridContextMenuDefinition
      ],
    });

    service = TestBed.inject(TakeoffAuditTrailGridContextMenuDefinition);
    translocoService = TestBed.inject(TranslocoService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getContextMenuDefinition', () => {
    it('should return an array of context menu items', () => {
      const result = service.getContextMenuDefinition();
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBe(1); // Currently only contains delete action
    });

    it('should include the delete menu item', () => {
      const translatedText = 'Delete';
      jest.spyOn(translocoService, 'translate').mockReturnValue(translatedText);

      const result = service.getContextMenuDefinition();

      const deleteMenuItem = result[0];
      expect(deleteMenuItem.id).toBe('menuDelete');
      expect(deleteMenuItem.text).toBe(translatedText);
      expect(deleteMenuItem.action).toBe('delete');
      expect(Array.isArray(deleteMenuItem.items)).toBe(true);
      expect(deleteMenuItem.items.length).toBe(0);
    });

    it('should translate the delete menu text', () => {
      const translateSpy = jest.spyOn(translocoService, 'translate');
      service.getContextMenuDefinition();
      expect(translateSpy).toHaveBeenCalledWith('estimateTakeoffFeature.deleteMultipleButtonTooltip');
    });
  });
});
