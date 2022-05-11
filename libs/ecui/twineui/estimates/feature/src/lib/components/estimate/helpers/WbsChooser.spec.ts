import { Estimate, EstimateDataSource } from '../../../..';
import { WbsChooser } from './WbsChooser';

describe('WbsChooser', () => {
    it('compare wbs', () => {
        const estimate = new Estimate('test', 'test');
        EstimateDataSource.buildMockEstimate(estimate);
        const wbses = estimate.wbsItems.getAll();

        const wbsChooser = new WbsChooser(undefined, undefined);
        expect(wbsChooser.compareWbs(wbses[0], wbses[1])).toBe(0);
    
        wbses[0].name = 'wbs1';
        wbses[1].name = 'wbs2';
        expect(wbsChooser.compareWbs(wbses[0], wbses[1])).toBe(-1);
    
        wbses[0].name = 'wbs3';
        expect(wbsChooser.compareWbs(wbses[0], wbses[1])).toBe(1);
    
        wbses[0].code = '101';
        wbses[1].code = '102';
        expect(wbsChooser.compareWbs(wbses[0], wbses[1])).toBe(-1);
    
        wbses[0].code = '103';
        expect(wbsChooser.compareWbs(wbses[0], wbses[1])).toBe(1);
      });
})