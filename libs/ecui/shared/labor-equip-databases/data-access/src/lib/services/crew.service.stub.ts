import { of } from 'rxjs';
import { CrewService } from './crew.service';

export class CrewServiceStub {
  static provide() {
    return { provide: CrewService, useFactory: () => new CrewServiceStub() };
  }

  getAllCrews() {
    return of([]);
  }
}
