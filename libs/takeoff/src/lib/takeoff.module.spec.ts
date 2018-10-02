import { TakeoffModule } from './takeoff.module';

describe('TakeoffModule', () => {
  let takeoffModule: TakeoffModule;

  beforeEach(() => {
    takeoffModule = new TakeoffModule();
  });

  it('should create an instance', () => {
    expect(takeoffModule).toBeTruthy();
  });
});
