import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DataGridConfigFactory } from './data-grid-config-factory';
import { DataGridRegion } from './data-grid-region';

describe('DataGridConfigFactory', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      providers: [
        DataGridConfigFactory,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ]
    });
  });

  it('should be created', () => {
    const factory = TestBed.inject(DataGridConfigFactory);
    expect(factory).toBeTruthy();
  });

  it('should get Na Mechanical column config', () => {
    const factory = TestBed.inject(DataGridConfigFactory);

    const config = factory.getGridConfig(DataGridRegion.NAMechanical);

    expect(config.columnDefinitions.length).toEqual(11);
  });

  it('should get Na Electrical column config', () => {
    const factory = TestBed.inject(DataGridConfigFactory);

    const config = factory.getGridConfig(DataGridRegion.NAElectrical);

    expect(config.columnDefinitions.length).toEqual(11);
  });

  it('should get UK column config', () => {
    const factory = TestBed.inject(DataGridConfigFactory);

    const config = factory.getGridConfig(DataGridRegion.UK);

    expect(config.columnDefinitions.length).toEqual(11);
  });

  it('should get Swiss column config', () => {
    const factory = TestBed.inject(DataGridConfigFactory);

    const config = factory.getGridConfig(DataGridRegion.Swiss);

    expect(config.columnDefinitions.length).toEqual(10);
  });

  it('should not provide configuration if region does not exist', () => {
    const factory = TestBed.inject(DataGridConfigFactory);

    const config = factory.getGridConfig(undefined);

    expect(config).toBeFalsy();
  });
});
