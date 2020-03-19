import { Action } from '@ngrx/store';
import { Entity } from './modal.reducer';

export enum ModalActionTypes {
  LoadModal = '[Modal] Load Modal',
  ModalLoaded = '[Modal] Modal Loaded',
  ModalLoadError = '[Modal] Modal Load Error'
}

export class LoadModal implements Action {
  readonly type = ModalActionTypes.LoadModal;
}

export class ModalLoadError implements Action {
  readonly type = ModalActionTypes.ModalLoadError;
  constructor(public payload: any) {}
}

export class ModalLoaded implements Action {
  readonly type = ModalActionTypes.ModalLoaded;
  constructor(public payload: Entity[]) {}
}

export type ModalAction = LoadModal | ModalLoaded | ModalLoadError;

export const fromModalActions = {
  LoadModal,
  ModalLoaded,
  ModalLoadError
};
