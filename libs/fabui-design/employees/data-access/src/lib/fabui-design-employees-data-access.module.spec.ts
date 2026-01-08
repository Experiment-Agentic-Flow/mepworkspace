import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { FabuiEmployeesDataAccessModule } from './fabui-design-employees-data-access.module';
import { EmployeesDataAccessConfig } from './config/employees.config';

describe('FabuiEmployeesDataAccessModule', () => {
  it('returns providers binding the supplied config instance when using forRoot', () => {
    const config = new EmployeesDataAccessConfig();
    config.apiUrl = 'https://example.com/api';

    const moduleWithProviders = FabuiEmployeesDataAccessModule.forRoot(config);

    expect(moduleWithProviders.ngModule).toBe(FabuiEmployeesDataAccessModule);
    expect(moduleWithProviders.providers).toEqual(
      expect.arrayContaining([
        { provide: EmployeesDataAccessConfig, useValue: config },
      ])
    );
  });

  it('exposes the EmployeesDataAccessConfig for injection', () => {
    const config = new EmployeesDataAccessConfig();
    config.apiUrl = 'https://example.com/api';

    TestBed.configureTestingModule({
      imports: [
        StoreModule.forRoot({}),
        EffectsModule.forRoot([]),
        FabuiEmployeesDataAccessModule.forRoot(config),
      ],
    });

    expect(TestBed.inject(EmployeesDataAccessConfig)).toBe(config);
  });
});
