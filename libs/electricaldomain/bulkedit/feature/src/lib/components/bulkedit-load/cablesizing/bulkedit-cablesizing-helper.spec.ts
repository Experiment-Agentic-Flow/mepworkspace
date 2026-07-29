import { DisplayableMaxCableSize } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { EMPTY } from 'rxjs';
import { LOAD_COLUMNS } from '../bulkedit-load.constants';
import {
  getMaxCableSizeColumn,
  getMaxCableSizeDisplayText,
  isMaxCableSizeEditable,
  setupMaxCableSizeEditorOptions,
} from './bulkedit-cablesizing-helper';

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

      expect(column.lookup).toEqual(expect.objectContaining({ valueExpr: 'value', displayExpr: 'description' }));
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
      setupMaxCableSizeEditorOptions(
        event,
        'load-1',
        () => ({}),
        EMPTY,
        () => undefined
      );

      expect(event.editorOptions.placeholder).toBe('No Limit');
    });

    it('should set placeholder to current display text when value is numeric', () => {
      event.row.data.maxCableSize = 25;
      event.row.data.maxCableSizeDisplay = '25 mm²';

      setupMaxCableSizeEditorOptions(
        event,
        'load-1',
        () => ({}),
        EMPTY,
        () => undefined
      );

      expect(event.editorOptions.placeholder).toBe('25 mm²');
    });

    it('should set placeholder to empty string when no display text exists', () => {
      event.row.data.maxCableSizeDisplay = '';

      setupMaxCableSizeEditorOptions(
        event,
        'load-1',
        () => ({}),
        EMPTY,
        () => undefined
      );

      expect(event.editorOptions.placeholder).toBe('');
    });

    it('should set searchEnabled to true by default', () => {
      setupMaxCableSizeEditorOptions(
        event,
        'load-1',
        () => ({}),
        EMPTY,
        () => undefined
      );

      expect(event.editorOptions.searchEnabled).toBe(true);
    });

    it('should set searchEnabled to false when specified', () => {
      setupMaxCableSizeEditorOptions(
        event,
        'load-1',
        () => ({}),
        EMPTY,
        () => undefined,
        false
      );

      expect(event.editorOptions.searchEnabled).toBe(false);
    });

    it('should set placeholder to empty string when maxCableSizeDisplay is empty', () => {
      event.row.data.maxCableSizeDisplay = '';

      setupMaxCableSizeEditorOptions(
        event,
        'load-1',
        () => ({}),
        EMPTY,
        () => undefined
      );

      expect(event.editorOptions.placeholder).toBe('');
    });

    it('should not modify editorOptions when dataField is not maxCableSize', () => {
      event.dataField = 'someOtherField';
      const originalOptions = { ...event.editorOptions };

      setupMaxCableSizeEditorOptions(
        event,
        'load-1',
        () => ({}),
        EMPTY,
        () => undefined
      );

      expect(event.editorOptions).toEqual(originalOptions);
    });

    it('should set dataSource as a CustomStore', () => {
      setupMaxCableSizeEditorOptions(
        event,
        'load-1',
        () => ({}),
        EMPTY,
        () => undefined
      );

      expect(event.editorOptions.dataSource).toBeDefined();
      expect(event.editorOptions.dataSource.key()).toBe('value');
    });
  });

  describe('getMaxCableSizeDisplayText', () => {
    it('should return empty string when model is null', () => {
      expect(getMaxCableSizeDisplayText(null)).toBe('');
    });

    it('should return empty string when model is undefined', () => {
      expect(getMaxCableSizeDisplayText(undefined)).toBe('');
    });

    it('should return empty string when not connected to cable', () => {
      const model: DisplayableMaxCableSize = { isConnectedToCable: false };

      expect(getMaxCableSizeDisplayText(model)).toBe('');
    });

    it('should return fixedCableSizeDisplayValue when connected but not auto cable size', () => {
      const model: DisplayableMaxCableSize = {
        isConnectedToCable: true,
        isAutoCableSize: false,
        fixedCableSizeDisplayValue: '16 mm²',
      };

      expect(getMaxCableSizeDisplayText(model)).toBe('16 mm²');
    });

    it('should return empty string when connected, fixed size, but no fixedCableSizeDisplayValue', () => {
      const model: DisplayableMaxCableSize = {
        isConnectedToCable: true,
        isAutoCableSize: false,
      };

      expect(getMaxCableSizeDisplayText(model)).toBe('');
    });

    it('should return maxCableSizeDisplayValue when connected and auto cable size', () => {
      const model: DisplayableMaxCableSize = {
        isConnectedToCable: true,
        isAutoCableSize: true,
        maxCableSizeDisplayValue: 'No Limit',
      };

      expect(getMaxCableSizeDisplayText(model)).toBe('No Limit');
    });

    it('should return empty string when connected, auto, but no maxCableSizeDisplayValue', () => {
      const model: DisplayableMaxCableSize = {
        isConnectedToCable: true,
        isAutoCableSize: true,
      };

      expect(getMaxCableSizeDisplayText(model)).toBe('');
    });

    it('should default isAutoCableSize to true when undefined', () => {
      const model: DisplayableMaxCableSize = {
        isConnectedToCable: true,
        maxCableSizeDisplayValue: '25 mm²',
      };

      expect(getMaxCableSizeDisplayText(model)).toBe('25 mm²');
    });
  });

  describe('isMaxCableSizeEditable', () => {
    it('should return false when model is null', () => {
      expect(isMaxCableSizeEditable(null)).toBe(false);
    });

    it('should return false when model is undefined', () => {
      expect(isMaxCableSizeEditable(undefined)).toBe(false);
    });

    it('should return false when not connected to cable', () => {
      const model: DisplayableMaxCableSize = { isConnectedToCable: false, isAutoCableSize: true };

      expect(isMaxCableSizeEditable(model)).toBe(false);
    });

    it('should return false when connected but not auto cable size', () => {
      const model: DisplayableMaxCableSize = { isConnectedToCable: true, isAutoCableSize: false };

      expect(isMaxCableSizeEditable(model)).toBe(false);
    });

    it('should return true when connected and auto cable size', () => {
      const model: DisplayableMaxCableSize = { isConnectedToCable: true, isAutoCableSize: true };

      expect(isMaxCableSizeEditable(model)).toBe(true);
    });

    it('should default isAutoCableSize to true when undefined', () => {
      const model: DisplayableMaxCableSize = { isConnectedToCable: true };

      expect(isMaxCableSizeEditable(model)).toBe(true);
    });

    it('should default isConnectedToCable to false when undefined', () => {
      const model: DisplayableMaxCableSize = { isAutoCableSize: true };

      expect(isMaxCableSizeEditable(model)).toBe(false);
    });
  });
});
