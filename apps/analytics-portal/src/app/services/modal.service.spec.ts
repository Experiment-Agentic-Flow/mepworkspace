/*
 * Copyright © 2021, Trimble Inc.
 * All rights reserved.
 *
 * The entire contents of this file is protected by U.S. and
 * International Copyright Laws. Unauthorized reproduction,
 * reverse-engineering, and distribution of all or any portion of
 * the code contained in this file is strictly prohibited and may
 * result in severe civil and criminal penalties and will be
 * prosecuted to the maximum extent possible under the law.
 *
 * CONFIDENTIALITY
 *
 * This source code and all resulting intermediate files, as well as the
 * application design, are confidential and proprietary trade secrets of
 * Trimble Inc.
 */

import { TestBed } from '@angular/core/testing';
import { MockProvider } from 'ng-mocks';
import { BsModalRef, BsModalService, ModalModule } from 'ngx-bootstrap/modal';
import { SpinnerComponent } from '../shared/spinner/spinner.component';
import { ModalService, ModalSize } from './modal.service';

describe('ModalService', () => {
  let service: ModalService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MockProvider(BsModalService)],
      imports: [ModalModule.forRoot()],
    });
    service = TestBed.inject(ModalService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return the expected string when calling getModalClasses with size extraSmall', () => {
    const result = service.getModalClasses(ModalSize.extraSmall);
    expect(result).toContain('modal-xs');
  });

  it('should return the expected string when calling getModalClasses with size large', () => {
    const result = service.getModalClasses(ModalSize.large);
    expect(result).toContain('modal-lg');
  });

  it('should return the expected string when calling getModalClasses with size medium', () => {
    const result = service.getModalClasses(ModalSize.medium);
    expect(result).toContain('modal-md');
  });

  it('should return the expected string when calling getModalClasses with size small', () => {
    const result = service.getModalClasses(ModalSize.small);
    expect(result).toContain('modal-sm');
  });

  // it('should add a modal to the modals property when calling show', () => {
  //   const result = service.modals.length;
  //   const ref = service.show(SpinnerComponent, ModalSize.medium);
  //   service.hide(ref);
  //   expect(result + 1).toEqual(service.modals.length);
  // });

  // it('should set all modals content to null when calling hideAll', () => {
  //   service.show(SpinnerComponent, ModalSize.medium);
  //   service.show(SpinnerComponent, ModalSize.medium);
  //   service.show(SpinnerComponent, ModalSize.medium);
  //   service.hideAll();

  //   service.modals.forEach((modal: BsModalRef) => {
  //     expect(modal.content).toBeNull();
  //   });
  // });

  it('should do nothing when calling hide with a null argument', () => {
    const result = service.modals.length;
    const ref = service.show(SpinnerComponent, ModalSize.medium);
    service.hide(null);
    expect(result + 1).toEqual(service.modals.length);
    service.hideAll();
  });
});
