import { EMPTY } from 'rxjs';
import { getMaxCableSizeColumn, setupMaxCableSizeEditorOptions } from './bulkedit-cablesizing-helper';
import { LOAD_COLUMNS } from '../bulkedit-load.constants';

describe('bulkedit-cablesizing-helper', () => {
  describe('getMaxCableSizeColumn', () => {
    it('should include null-placeholder in cssClass', () => {
      const column = getMaxCableSizeColumn('Max Cable Size');

      expect(column.cssClass).toContain('null-placeholder');
    });

    it('should include column-header in cssClass', () => {
      const column = getMaxCableSizeColumn('Max Cable Size');

      expect(column.cssClass).toContain('column-header');
    });

    it('should set the caption from the argument', () => {
      const column = getMaxCableSizeColumn('Test Caption');

      expect(column.caption).toBe('Test Caption');
    });

    it('should configure lookup with value and description fields', () => {
      const column = getMaxCableSizeColumn('Max Cable Size');

      expect(column.lookup).toEqual(
        expect.objectContaining({ valueExpr: 'value', displayExpr: 'description' })
      );
    });
  });

  describe('setupMaxCableSizeEditorOptions', () => {
    let event: any;

    beforeEach(() => {
      jest.resetAllMocks();

      event = {
        dataField: LOAD_COLUMNS.maxCableSize,
        row: { data: { maxCableSize: null, maxCableSizeDisplay: 'No Limit' } },
        editorOptions: {},
      };
    });

    it('should set placeholder to current display text when value is null', () => {
      setupMaxCableSizeEditorOptions(event, 'load-1', () => ({}), EMPTY, () => undefined);

      expect(event.editorOptions.placeholder).toBe('No Limit');
    });

    it('should set placeholder to current display text when value is numeric', () => {
      event.row.data.maxCableSize = 25;
      event.row.data.maxCableSizeDisplay = '25 mm²';

      setupMaxCableSizeEditorOptions(event, 'load-1', () => ({}), EMPTY, () => undefined);

      expect(event.editorOptions.placeholder).toBe('25 mm²');
    });

    it('should set placeholder to empty string when no display text exists', () => {
      event.row.data.maxCableSizeDisplay = '';

      setupMaxCableSizeEditorOptions(event, 'load-1', () => ({}), EMPTY, () => undefined);

      expect(event.editorOptions.placeholder).toBe('');
    });

    it('should set searchEnabled to true by default', () => {
      setupMaxCableSizeEditorOptions(event, 'load-1', () => ({}), EMPTY, () => undefined);

      expect(event.editorOptions.searchEnabled).toBe(true);
    });

    it('should set searchEnabled to false when specified', () => {
      setupMaxCableSizeEditorOptions(event, 'load-1', () => ({}), EMPTY, () => undefined, false);

      expect(event.editorOptions.searchEnabled).toBe(false);
    });

    it('should set placeholder to empty string when maxCableSizeAvailable is false', () => {
      event.row.data.maxCableSizeAvailable = false;
      event.row.data.maxCableSizeDisplay = 'No Limit';

      setupMaxCableSizeEditorOptions(event, 'load-1', () => ({}), EMPTY, () => undefined);

      expect(event.editorOptions.placeholder).toBe('');
    });

    it('should not modify editorOptions when dataField is not maxCableSize', () => {
      event.dataField = 'someOtherField';
      const originalOptions = { ...event.editorOptions };

      setupMaxCableSizeEditorOptions(event, 'load-1', () => ({}), EMPTY, () => undefined);

      expect(event.editorOptions).toEqual(originalOptions);
    });

    it('should set dataSource as a CustomStore', () => {
      setupMaxCableSizeEditorOptions(event, 'load-1', () => ({}), EMPTY, () => undefined);

      expect(event.editorOptions.dataSource).toBeDefined();
      expect(event.editorOptions.dataSource.key()).toBe('value');
    });
  });
});
