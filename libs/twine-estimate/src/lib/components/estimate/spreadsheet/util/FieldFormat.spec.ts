import { FieldFormat, FieldFormatMode, FieldFormatShow } from './FieldFormat';

describe('FieldFormat', () => {
 
    beforeEach(() => {
        //TestBed.configureTestingModule({})

    });

    it('should be created', () => {
        const fieldFormat: FieldFormat = new FieldFormat();
        expect(fieldFormat).toBeTruthy();
    });

    it('empty', () => {
        let fieldFormat = new FieldFormat("");

        expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.NumberFixedDecimal);
        expect(fieldFormat.numberOfDecimals).toBe(0);
    });
 
    it('empty part, ignore', () => {
        let fieldFormat = new FieldFormat("N0:");

        expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.NumberFixedDecimal);
        expect(fieldFormat.numberOfDecimals).toBe(0);
    });
 
    it('should save and get V format', () => {
        let fieldFormat = new FieldFormat("V2");

        expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.NumberVariableDecimal);
        expect(fieldFormat.numberOfDecimals).toBe(2);
    });

    it('should save and get N format', () => {
        let fieldFormat = new FieldFormat("N3");

        expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.NumberFixedDecimal);
        expect(fieldFormat.numberOfDecimals).toBe(3);
    });

    it('should save and get P format', () => {
        let fieldFormat = new FieldFormat("P1");

        expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.NumberPercent);
        expect(fieldFormat.numberOfDecimals).toBe(1);
    });

    it('should save and get C format', () => {
        let fieldFormat = new FieldFormat("C2");

        expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.NumberCurrency);
        expect(fieldFormat.numberOfDecimals).toBe(2);
    });

    it('should save and get :Z- format', () => {
        let fieldFormat = new FieldFormat("P2:Z-");


        expect(fieldFormat.showZeros).toBe(FieldFormatShow.Hide);
    });

    it('should save and get :Z+ format', () => {
        let fieldFormat = new FieldFormat("P2:Z+");

        expect(fieldFormat.showZeros).toBe(FieldFormatShow.Show);
    });
  
    it('should save and get :S- format', () => {
        let fieldFormat = new FieldFormat("P2:S-");


        expect(fieldFormat.showSeparators).toBe(FieldFormatShow.Hide);
    });


    it('should save and get :S+ format', () => {
        let fieldFormat = new FieldFormat("P2:S+");

        expect(fieldFormat.showSeparators).toBe(FieldFormatShow.Show);
    });

  
});
