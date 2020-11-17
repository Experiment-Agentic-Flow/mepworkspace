import { TestBed } from '@angular/core/testing';
import { ColorSelectorService } from './colorselector.service';

describe('ColorselectorService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ColorSelectorService]
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ColorSelectorService);
    expect(subject).toBeTruthy();
  });

  describe('Constructor', () => {
    it('should set colors to the list of colors', () => {
      const subject = TestBed.inject(ColorSelectorService);
      expect(subject.colors).toEqual([
        '#6E0707',
        '#C97800',
        '#144707',
        '#000B69',
        '#45005F',
        '#DE1919',
        '#E9C700',
        '#5CCF3D',
        '#1264DB',
        '#CF2DEC',
        '#FB824F',
        '#C7E26A',
        '#34A98D',
        '#6491D2',
        '#CD9FFC'
      ]);
    });
  });

  describe('getColorList', () => {
    it('should return the list of colors created in teh constructor', () => {
      const subject = TestBed.inject(ColorSelectorService);
      expect(subject.getColorList()).toEqual([
        '#6E0707',
        '#C97800',
        '#144707',
        '#000B69',
        '#45005F',
        '#DE1919',
        '#E9C700',
        '#5CCF3D',
        '#1264DB',
        '#CF2DEC',
        '#FB824F',
        '#C7E26A',
        '#34A98D',
        '#6491D2',
        '#CD9FFC'
      ]);
    });
  });

  describe('getNextAvailableColor', () => {
    it('should return the first color not in the list of used colors that exists in the list of colors', () => {
      const subject = TestBed.inject(ColorSelectorService);
      expect(subject.getNextAvailableColor(['#6E0707', '#C97800', '#144707', '#000B69', '#45005F'])).toEqual('#DE1919');
    });

    it('should return the first color in the list of colors if all the colors have been used', () => {
      const subject = TestBed.inject(ColorSelectorService);
      expect(
        subject.getNextAvailableColor([
          '#6E0707',
          '#C97800',
          '#144707',
          '#000B69',
          '#45005F',
          '#DE1919',
          '#E9C700',
          '#5CCF3D',
          '#1264DB',
          '#CF2DEC',
          '#FB824F',
          '#C7E26A',
          '#34A98D',
          '#6491D2',
          '#CD9FFC'
        ])
      ).toEqual('#6E0707');
    });
  });
});
