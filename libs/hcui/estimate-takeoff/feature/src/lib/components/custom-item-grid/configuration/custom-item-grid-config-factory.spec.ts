import { TestBed } from '@angular/core/testing';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { StateService } from '../../../application-services/state.service';
import { CustomItemGridConfigFactory } from './custom-item-grid-config-factory';

describe('CustomItemGridConfigFactory', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        CustomItemGridConfigFactory,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        StateService
      ]
    });
  });

  it('should be created', () => {
    const factory = TestBed.inject(CustomItemGridConfigFactory);
    expect(factory).toBeTruthy();
  });

  it('should get NA Mechanical column config', () => {
    const factory = TestBed.inject(CustomItemGridConfigFactory);

    const config = factory.getGridOptions(ContentViewType.NAMechanical);

    expect(config.columns.length).toEqual(10);
  });

  it('should get NA Electrical column config', () => {
    const factory = TestBed.inject(CustomItemGridConfigFactory);

    const config = factory.getGridOptions(ContentViewType.NAElectrical);

    expect(config.columns.length).toEqual(9);
  });

  it('should get UK column config', () => {
    const factory = TestBed.inject(CustomItemGridConfigFactory);

    const config = factory.getGridOptions(ContentViewType.UK);

    expect(config.columns.length).toEqual(9);
  });

  it('should get Swiss column config', () => {
    const factory = TestBed.inject(CustomItemGridConfigFactory);

    const config = factory.getGridOptions(ContentViewType.Swiss);

    expect(config.columns.length).toEqual(7);
  });

  it('should not provide configuration if region does not exist', () => {
    const factory = TestBed.inject(CustomItemGridConfigFactory);

    const config = factory.getGridOptions(undefined);

    expect(config).toBeFalsy();
  });
});
