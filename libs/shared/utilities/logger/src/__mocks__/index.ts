import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class Logger {
  log = jest.fn();
  warn = jest.fn();
  error = jest.fn();
  debug = jest.fn();
  track = jest.fn();
}
