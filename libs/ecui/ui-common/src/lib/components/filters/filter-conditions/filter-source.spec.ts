import { FilterSource } from './filter-source';
import { ValueChecked } from './value-checked';
import { NoneCondition } from './none-condition';
import { FilterItem } from './filter-item';
import { ProvidedValue } from '@hcworkspace/ecui/utils-common';

describe('FilterSource', () => {
  let subject: FilterSource;

  beforeEach(() => {
    jest.resetAllMocks();
    subject = new FilterSource('cost', 'Cost');
    subject.condition = new NoneCondition();
    subject.filterByValueChecked = { '1': new ValueChecked(true), '2': new ValueChecked(true) };
  });

  describe('constructor', () => {
    it('should set columnName and displayName when instantiated', () => {
      const fs = new FilterSource('myColumn', 'My Column');
      expect(fs.columnName).toBe('myColumn');
      expect(fs.displayName).toBe('My Column');
    });

    it('should initialize with default property values when instantiated', () => {
      const fs = new FilterSource('col', 'Col');
      expect(fs.source).toEqual([]);
      expect(fs.dispalySource).toEqual([]);
      expect(fs.valueName).toBe('id');
      expect(fs.textName).toBe('name');
      expect(fs.checkAll).toBe(true);
      expect(fs.isUnique).toBe(false);
      expect(fs.useValue).toBe(true);
      expect(fs.useCondition).toBe(false);
      expect(fs.filterByValueChecked).toEqual({});
    });
  });

  describe('ValueChecked', () => {
    it('should set checked and initialize filterValue when no filterValue provided', () => {
      const vc = new ValueChecked(true);
      expect(vc.checked).toBe(true);
      expect(vc.filterValue).toBeInstanceOf(ProvidedValue);
    });

    it('should use the provided filterValue when given', () => {
      const pv = new ProvidedValue();
      pv.value = 'test';
      const vc = new ValueChecked(false, pv);
      expect(vc.checked).toBe(false);
      expect(vc.filterValue).toBe(pv);
    });
  });

  describe('filterCount', () => {
    it('should return the count of checked items when some are checked', () => {
      subject.addItem({ id: '1', name: 'Item 1', checked: true });
      subject.addItem({ id: '2', name: 'Item 2', checked: false });
      subject.addItem({ id: '3', name: 'Item 3', checked: true });
      expect(subject.filterCount).toBe(2);
    });

    it('should return 0 when no items are checked', () => {
      subject.addItem({ id: '1', name: 'Item 1', checked: false });
      expect(subject.filterCount).toBe(0);
    });

    it('should return 0 when dispalySource is empty', () => {
      expect(subject.filterCount).toBe(0);
    });
  });

  describe('initDisplaySource', () => {
    it('should populate dispalySource from source when called', () => {
      subject.source = [
        { id: '1', name: 'Alpha' },
        { id: '2', name: 'Beta' },
      ];
      subject.initDisplaySource();
      expect(subject.dispalySource.length).toBe(2);
      expect(subject.dispalySource[0].value).toBe('1');
      expect(subject.dispalySource[0].text).toBe('Alpha');
      expect(subject.dispalySource[0].checked).toBe(false);
      expect(subject.dispalySource[0].found).toBe(true);
      expect(subject.dispalySource[1].value).toBe('2');
      expect(subject.dispalySource[1].text).toBe('Beta');
    });

    it('should clear previous dispalySource entries when called again', () => {
      subject.source = [{ id: '1', name: 'Alpha' }];
      subject.initDisplaySource();
      subject.source = [{ id: '2', name: 'Beta' }];
      subject.initDisplaySource();
      expect(subject.dispalySource.length).toBe(1);
      expect(subject.dispalySource[0].value).toBe('2');
    });

    it('should use FilterSource.blanks as text when name is undefined', () => {
      subject.source = [{ id: '1', name: undefined }];
      subject.initDisplaySource();
      expect(subject.dispalySource[0].text).toBe(FilterSource.blanks);
    });

    it('should update foundItems after initializing display source', () => {
      subject.source = [{ id: '1', name: 'Alpha' }];
      subject.initDisplaySource();
      expect(subject.foundItems.length).toBe(1);
    });
  });

  describe('findItems', () => {
    const setupThreeItems = () => {
      subject.source = [
        { id: '1', name: 'Alpha' },
        { id: '2', name: 'Beta' },
        { id: '3', name: 'Gamma' },
      ];
      subject.initDisplaySource();
    };

    it('should mark matching items as found when searching by text', () => {
      setupThreeItems();
      subject.findItems('al');
      expect(subject.dispalySource[0].found).toBe(true);
      expect(subject.dispalySource[1].found).toBe(false);
      expect(subject.dispalySource[2].found).toBe(false);
      expect(subject.foundItems.length).toBe(1);
      expect(subject.foundItems[0].text).toBe('Alpha');
    });

    it('should update foundItems to only contain matching items when search is applied', () => {
      setupThreeItems();
      subject.findItems('alp');
      const foundTexts = subject.foundItems.map((i) => i.text);
      expect(foundTexts).toContain('Alpha');
      expect(foundTexts).not.toContain('Beta');
      expect(foundTexts).not.toContain('Gamma');
    });

    it('should mark all items as found and return all foundItems when empty string is searched', () => {
      setupThreeItems();
      subject.findItems('');
      expect(subject.foundItems.length).toBe(3);
      expect(subject.dispalySource.every((i) => i.found)).toBe(true);
    });
  });

  describe('updateFoundItems', () => {
    it('should deduplicate items by text when isUnique is true', () => {
      subject.isUnique = true;
      subject.source = [
        { id: '1', name: 'Alpha' },
        { id: '2', name: 'Alpha' },
        { id: '3', name: 'Beta' },
      ];
      subject.initDisplaySource();
      expect(subject.foundItems.length).toBe(2);
      expect(subject.foundItems.map((i) => i.text)).toEqual(['Alpha', 'Beta']);
    });

    it('should not deduplicate when isUnique is false', () => {
      subject.isUnique = false;
      subject.source = [
        { id: '1', name: 'Alpha' },
        { id: '2', name: 'Alpha' },
      ];
      subject.initDisplaySource();
      expect(subject.foundItems.length).toBe(2);
    });
  });

  describe('getCheckedValues', () => {
    it('should return values of checked entries when some are checked', () => {
      const pv1 = new ProvidedValue();
      pv1.value = 'val1';
      const pv2 = new ProvidedValue();
      pv2.value = 'val2';
      subject.filterByValueChecked = {
        key1: new ValueChecked(true, pv1),
        key2: new ValueChecked(false, pv2),
      };
      const result = subject.getCheckedValues();
      expect(result).toEqual(['val1']);
      expect(result.length).toBe(1);
    });

    it('should return an empty array when no entries are checked', () => {
      const pv = new ProvidedValue();
      pv.value = 'val1';
      subject.filterByValueChecked = { key1: new ValueChecked(false, pv) };
      expect(subject.getCheckedValues()).toEqual([]);
    });

    it('should return an empty array when filterByValueChecked is empty', () => {
      subject.filterByValueChecked = {};
      expect(subject.getCheckedValues()).toEqual([]);
    });

    it('should return values for all checked entries when all are checked', () => {
      const pv1 = new ProvidedValue();
      pv1.value = 'a';
      const pv2 = new ProvidedValue();
      pv2.value = 'b';
      subject.filterByValueChecked = {
        k1: new ValueChecked(true, pv1),
        k2: new ValueChecked(true, pv2),
      };
      expect(subject.getCheckedValues()).toEqual(['a', 'b']);
    });
  });

  describe('addItem', () => {
    it('should cover the rest', () => {
      // COVERAGE_ONLY
      expect(subject.dispalySource.length).toBe(0);

      subject.addItem({ id: '1', name: undefined, checked: true });
      expect(subject.dispalySource.length).toBe(1);

      subject.addItem(subject.dispalySource[0]);
      expect(subject.dispalySource.length).toBe(2);
    });

    it('should add a FilterItem directly when given a FilterItem instance', () => {
      const item = new FilterItem();
      item.value = '99';
      item.text = 'Direct';
      item.checked = true;
      subject.addItem(item);
      expect(subject.dispalySource.length).toBe(1);
      expect(subject.dispalySource[0]).toBe(item);
      expect(subject.dispalySource[0].value).toBe('99');
      expect(subject.dispalySource[0].text).toBe('Direct');
      expect(subject.dispalySource[0].checked).toBe(true);
    });

    it('should map object properties using valueName and textName when adding a plain object', () => {
      subject.addItem({ id: 'abc', name: 'My Item' });
      const item = subject.dispalySource[0];
      expect(item.value).toBe('abc');
      expect(item.text).toBe('My Item');
      expect(item.checked).toBe(false);
      expect(item.found).toBe(true);
    });
  });
});
