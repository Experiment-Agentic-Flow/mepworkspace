import { TestBed } from '@angular/core/testing';
import { StateRestoreService } from './state-restore.service';

describe('StateRestoreService', () => {
  let service: StateRestoreService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [StateRestoreService],
    });
    service = TestBed.inject(StateRestoreService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should restore missing properties from initial state', () => {
    const currentState = { a: 1 };
    const initialState = { a: 0, b: 2 };
    const result = service.restoreState(currentState, initialState);

    expect(result).toEqual({ a: 1, b: 2 });
  });

  it('should not overwrite existing properties in current state', () => {
    const currentState = { a: 1, b: 3 };
    const initialState = { a: 0, b: 2, c: 4 };
    const result = service.restoreState(currentState, initialState);

    expect(result).toEqual({ a: 1, b: 3, c: 4 });
  });

  it('should handle nested objects and restore missing properties', () => {
    const currentState: { a: Partial<{ x: number }>; b: number } = {
      a: { x: 10 },
      b: 3,
    };
    const initialState: { a: Partial<{ x: number; y: number }>; b: number; c: number } = {
      a: { x: 0, y: 20 },
      b: 2,
      c: 4,
    };
    const result = service.restoreState(currentState, initialState);

    expect(result).toEqual({ a: { x: 10, y: 20 }, b: 3, c: 4 });
  });

  it('should not overwrite nested objects with undefined or null', () => {
    const currentState: { a: Partial<{ x: number }>; b: number } = {
      a: { x: 10 },
      b: null,
    };
    const initialState: { a: Partial<{ x: number; y: number }>; b: number; c: number } = {
      a: { x: 0, y: 20 },
      b: 2,
      c: 4,
    };
    const result = service.restoreState(currentState, initialState);

    expect(result).toEqual({ a: { x: 10, y: 20 }, b: 2, c: 4 });
  });

  it('should return the initial state if current state is empty', () => {
    const currentState = {};
    const initialState = { a: 1, b: 2 };
    const result = service.restoreState(currentState, initialState);

    expect(result).toEqual({ a: 1, b: 2 });
  });

  it('should handle arrays without merging them', () => {
    const currentState = { a: [1, 2] };
    const initialState = { a: [3, 4], b: 2 };
    const result = service.restoreState(currentState, initialState);

    expect(result).toEqual({ a: [1, 2], b: 2 });
  });

  it('should restore state correctly when current state has null or undefined properties', () => {
    const currentState = { a: null, b: undefined };
    const initialState = { a: 1, b: 2, c: 3 };
    const result = service.restoreState(currentState, initialState);

    expect(result).toEqual({ a: 1, b: 2, c: 3 });
  });
});
