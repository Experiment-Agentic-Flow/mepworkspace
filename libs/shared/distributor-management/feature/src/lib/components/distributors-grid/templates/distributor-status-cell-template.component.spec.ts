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
    it('should return "approved" cellValue is "Approved"', () => {
      const fixture = TestBed.createComponent(DistributorStatusCellTemplateComponent);
      const component = fixture.componentInstance;

      const result = component.getTranslation(DistributorStatus.Approved);

      expect(result).toEqual('approved');
    });

    it('should return "rejected" cellValue is "Rejected"', () => {
      const fixture = TestBed.createComponent(DistributorStatusCellTemplateComponent);
      const component = fixture.componentInstance;

      const result = component.getTranslation(DistributorStatus.Rejected);

      expect(result).toEqual('rejected');
    });

    it('should return "submitted" cellValue is "Submitted to Distributor"', () => {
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

    it('should return "unknownStatus" cellValue is not recognized', () => {
      const fixture = TestBed.createComponent(DistributorStatusCellTemplateComponent);
      const component = fixture.componentInstance;

      const result = component.getTranslation('XYZ');

      expect(result).toEqual('unknownStatus');
    });
  });
});
