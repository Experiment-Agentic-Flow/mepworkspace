import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { LabEqService } from './labeq-service';

describe('LabEqService', () => {
  let subject: LabEqService;

  beforeEach(() => {
    jest.resetAllMocks();
    subject = TestBed.inject(LabEqService);
  });

  describe('component creation', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      expect(subject).toBeTruthy();
    });
  });

  describe('rate table selection state', () => {
    it('should emit false as initial value when service is created', async () => {
      const result = await firstValueFrom(subject.isCreateRateTableClicked$);

      expect(result).toBe(false);
    });

    it('should emit true when createRateTableSelected is called with true', async () => {
      subject.createRateTableSelected(true);

      const result = await firstValueFrom(subject.isCreateRateTableClicked$);

      expect(result).toBe(true);
    });

    it('should emit false when createRateTableSelected is called with false after true', async () => {
      subject.createRateTableSelected(true);
      subject.createRateTableSelected(false);

      const result = await firstValueFrom(subject.isCreateRateTableClicked$);

      expect(result).toBe(false);
    });
  });
});
