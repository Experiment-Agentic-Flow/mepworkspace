import { TestBed } from '@angular/core/testing';
import { DataGridConfigFactory } from './data-grid-config-factory';
import { DataGridType } from './data-grid-type';

describe('DataGridConfigFactory', () => {
  const translationStub = <any>{
    translate() {}
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [DataGridConfigFactory]
    });
  });

  it('should be created', () => {
    const factory = TestBed.inject(DataGridConfigFactory);
    expect(factory).toBeTruthy();
  });

  it('should get Na Mechanical column config', () => {
    const factory = TestBed.inject(DataGridConfigFactory);

    const config = factory.getGridConfig(DataGridType.NAMechanical, translationStub);

    expect(config.columnDefinitions.length).toEqual(25);
  });

  it('should get Na Electrical column config', () => {
    const factory = TestBed.inject(DataGridConfigFactory);

    const config = factory.getGridConfig(DataGridType.NAElectrical, translationStub);

    expect(config.columnDefinitions.length).toEqual(25);
  });

  it('should get UK column config', () => {
    const factory = TestBed.inject(DataGridConfigFactory);

    const config = factory.getGridConfig(DataGridType.UK, translationStub);

    expect(config.columnDefinitions.length).toEqual(25);
  });

  it('should get Swiss column config', () => {
    const factory = TestBed.inject(DataGridConfigFactory);

    const config = factory.getGridConfig(DataGridType.CH, translationStub);

    expect(config.columnDefinitions.length).toEqual(24);
  });

  it('should not provide configuration if region does not exist', () => {
    const factory = TestBed.inject(DataGridConfigFactory);

    const config = factory.getGridConfig(undefined, translationStub);

    expect(config).toBeFalsy();
  });
});
