import { TestBed } from "@angular/core/testing"
import { of } from "rxjs"
import { StateService } from "../aplication-services/state.service"

describe('Export Estimate Reducer', () => {
  beforeEach(() => {
    const mockStateService: StateService = {
      allDrawings$: of([]),
      closeoutState$: of()
    }
    TestBed.configureTestingModule({
      providers: [
        {provide: StateService, useFactory: () => mockStateService}
      ]
    })
  })
})
