import { InjectionToken } from '@angular/core';

export interface AnnotationsUpdateNotifier {
  notifyActiveAnnotationsUpdated(): void;
}

export const ANNOTATIONS_UPDATE_NOTIFIER = new InjectionToken<AnnotationsUpdateNotifier>(
  'ANNOTATIONS_UPDATE_NOTIFIER'
);