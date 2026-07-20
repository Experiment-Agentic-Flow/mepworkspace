import { TestBed } from '@angular/core/testing';

import { GraphicalTakeoffCalculatorToggler } from './graphical-takeoff-calculator-toggler';

describe('GraphicalTakeoffCalculatorToggler', () => {
  let service: GraphicalTakeoffCalculatorToggler;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GraphicalTakeoffCalculatorToggler);
  });

  describe('isTakeoffCalculatorPanelOpen', () => {
    it('should initialize with panel closed', () => {
      expect(service.isTakeoffCalculatorPanelOpen()).toBe(false);
    });
  });

  describe('toggleTakeoffCalculatorPanel', () => {
    it('should toggle panel state', () => {
      service.toggleTakeoffCalculatorPanel();
      expect(service.isTakeoffCalculatorPanelOpen()).toBe(true);

      service.toggleTakeoffCalculatorPanel();
      expect(service.isTakeoffCalculatorPanelOpen()).toBe(false);
    });
  });

  describe('openTakeoffCalculatorPanel', () => {
    it('should set panel state to open', () => {
      service.openTakeoffCalculatorPanel();
      expect(service.isTakeoffCalculatorPanelOpen()).toBe(true);
    });
  });

  describe('closeTakeoffCalculatorPanel', () => {
    it('should set panel state explicitly', () => {
      service.toggleTakeoffCalculatorPanel();
      expect(service.isTakeoffCalculatorPanelOpen()).toBe(true);

      service.closeTakeoffCalculatorPanel();
      expect(service.isTakeoffCalculatorPanelOpen()).toBe(false);
    });
  });
});
