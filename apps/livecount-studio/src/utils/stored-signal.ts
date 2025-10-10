import { effect, Injector, signal } from '@angular/core';
import { ReplaySubject } from 'rxjs';

const injector$ = new ReplaySubject<Injector>(1);
export function setStoredSignalInjector(injector: Injector) {
  injector$.next(injector);
}

export function storedSignal(storageKey: string, initialValue: string) {
  const storedValue = localStorage.getItem(storageKey);
  const _signal = signal(storedValue ?? initialValue);

  injector$.subscribe((injector) => {
    effect(
      () => {
        localStorage.setItem(storageKey, _signal());
      },
      { injector }
    );
  });

  return _signal;
}

export function storedSignalOption(storageKey: string, options: string[]) {
  const storedOption = localStorage.getItem(storageKey);
  const initialOption = storedOption && options.includes(storedOption) ? storedOption : options[0];

  const _signal = signal(initialOption);

  injector$.subscribe((injector) => {
    effect(
      () => {
        localStorage.setItem(storageKey, _signal());
      },
      { injector }
    );
  });

  return _signal;
}
