import { waitForAsync, TestBed } from '@angular/core/testing';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { DistributorStatusCellTemplateComponent } from './distributor-status-cell-template.component';
import { DistributorStatus } from '@hcworkspace/shared/distributor-management/model';

describe('DistributorStatusCellTemplateComponent', () => {
  const translocoLocaleServiceStub = <any>{
    localizeNumber() {},
  };
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [DistributorStatusCellTemplateComponent],
        providers: [
          {
            provide: TranslocoLocaleService,
            useFactory: () => translocoLocaleServiceStub,
          },
        ],
      }).compileComponents();
    })
  );

  describe('getTranslation', () => {
    it('should return "approved" if cellValue is "Approved"', () => {
      const fixture = TestBed.createComponent(DistributorStatusCellTemplateComponent);
      const component = fixture.componentInstance;

      const result = component.getTranslation(DistributorStatus.Approved);

      expect(result).toEqual('approved');
    });

    it('should return "rejected" if cellValue is "Rejected"', () => {
      const fixture = TestBed.createComponent(DistributorStatusCellTemplateComponent);
      const component = fixture.componentInstance;

      const result = component.getTranslation(DistributorStatus.Rejected);

      expect(result).toEqual('rejected');
    });

    it('should return "submitted" if cellValue is "Submitted to Distributor"', () => {
      const fixture = TestBed.createComponent(DistributorStatusCellTemplateComponent);
      const component = fixture.componentInstance;

      const result = component.getTranslation(DistributorStatus.Submitted);

      expect(result).toEqual('submitted');
    });

    it('should return "available" cellValue is "Available"', () => {
      const fixture = TestBed.createComponent(DistributorStatusCellTemplateComponent);
      const component = fixture.componentInstance;

      const result = component.getTranslation(DistributorStatus.Available);

      expect(result).toEqual('available');
    });

    it('should return "unknownStatus" if cellValue is not recognized', () => {
      const fixture = TestBed.createComponent(DistributorStatusCellTemplateComponent);
      const component = fixture.componentInstance;

      const result = component.getTranslation('XYZ');

      expect(result).toEqual('unknownStatus');
    });
  });

  describe('getBackgroundColor', () => {
    it('should return #72A544 if cellValue is "Approved"', () => {
      const fixture = TestBed.createComponent(DistributorStatusCellTemplateComponent);
      const component = fixture.componentInstance;

      const result = component.getBackgroundColor(DistributorStatus.Approved);

      expect(result).toEqual('#76A030');
    });

    it('should return #D52A33 if cellValue is "Rejected"', () => {
      const fixture = TestBed.createComponent(DistributorStatusCellTemplateComponent);
      const component = fixture.componentInstance;

      const result = component.getBackgroundColor(DistributorStatus.Rejected);

      expect(result).toEqual('#C81922');
    });

    it('should return FFBE00 if cellValue is "Submitted to Distributor"', () => {
      const fixture = TestBed.createComponent(DistributorStatusCellTemplateComponent);
      const component = fixture.componentInstance;

      const result = component.getBackgroundColor(DistributorStatus.Submitted);

      expect(result).toEqual('#FFBE00');
    });

    it('should return FFBE00 if cellValue is "Available"', () => {
      const fixture = TestBed.createComponent(DistributorStatusCellTemplateComponent);
      const component = fixture.componentInstance;

      const result = component.getBackgroundColor(DistributorStatus.Available);

      expect(result).toEqual('#E2E2E7');
    });
  });

  describe('getColor', () => {
    it('should return "white" if cellValue is "Approved"', () => {
      const fixture = TestBed.createComponent(DistributorStatusCellTemplateComponent);
      const component = fixture.componentInstance;

      const result = component.getColor(DistributorStatus.Approved);

      expect(result).toEqual('white');
    });

    it('should return "white" if cellValue is "Rejected"', () => {
      const fixture = TestBed.createComponent(DistributorStatusCellTemplateComponent);
      const component = fixture.componentInstance;

      const result = component.getColor(DistributorStatus.Rejected);

      expect(result).toEqual('white');
    });

    it('should return "black" if cellValue is "Submitted to Distributor"', () => {
      const fixture = TestBed.createComponent(DistributorStatusCellTemplateComponent);
      const component = fixture.componentInstance;

      const result = component.getColor(DistributorStatus.Submitted);

      expect(result).toEqual('black');
    });

    it('should return "black" if cellValue is "Available"', () => {
      const fixture = TestBed.createComponent(DistributorStatusCellTemplateComponent);
      const component = fixture.componentInstance;

      const result = component.getColor(DistributorStatus.Available);

      expect(result).toEqual('black');
    });
  });
});
