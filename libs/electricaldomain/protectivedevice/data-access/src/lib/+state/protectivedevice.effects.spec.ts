import { HttpClientModule } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { Observable } from 'rxjs';
import { ProtectivedeviceDataAccessConfig } from '../config/protectivedevice.config';
import { ProtectivedeviceEffects } from './protectivedevice.effects';

describe('ProtectivedeviceEffects', () => {
  let actions: Observable<Action>;
  let effects: ProtectivedeviceEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientModule],
      providers: [ProtectivedeviceEffects, provideMockActions(() => actions), provideMockStore(), ProtectivedeviceDataAccessConfig],
    });

    effects = TestBed.inject(ProtectivedeviceEffects);
  });

  // TODO add tests.
  it('should create', () => {
    expect(true).toBeTruthy();
  });
});
