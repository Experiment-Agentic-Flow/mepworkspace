import { of } from "rxjs";
import { HvacStandardsFacade } from "./hvac-standards.facade";
describe('HvacStandardsEffects', () => {
  it('should be created', () => {
    let f: HvacStandardsFacade;
    let t = of(1);
    console.log(t);
    console.log(f);
  });
});