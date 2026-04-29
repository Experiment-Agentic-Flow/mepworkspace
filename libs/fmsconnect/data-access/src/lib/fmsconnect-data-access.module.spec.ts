import { FmsconnectDataAccessModule } from './fmsconnect-data-access.module';

describe('FmsconnectDataAccessModule', () => {
  it('should have a module definition', () => {
    expect(FmsconnectDataAccessModule).toBeDefined();
  });

  it('forRoot should return a ModuleWithProviders referencing FmsconnectDataAccessModule', () => {
    const result = FmsconnectDataAccessModule.forRoot();
    expect(result.ngModule).toBe(FmsconnectDataAccessModule);
  });
});
