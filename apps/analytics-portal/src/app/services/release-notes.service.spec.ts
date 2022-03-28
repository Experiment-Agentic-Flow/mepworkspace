import { async } from '@angular/core/testing';
import { Injectable } from '@angular/core';
import { Observable, of as observableOf, throwError } from 'rxjs';

import { ReleaseNotesService } from './release-notes.service';

describe('ReleaseNotesService', () => {
  let service;

  beforeEach(() => {
    service = new ReleaseNotesService();
  });

  it('should run historical release notes', () => {
    const arr = service.allReleaseNotesDistributor;
    expect(arr).toEqual([]);
  });

  it('should run historical release notes', () => {
    const arr = service.allReleaseNotesContractor;
    expect(arr).toEqual([]);
  });

  it('should run historical release notes', () => {
    const arr = service.currentReleaseNotesDistributor;
    expect(arr).toEqual(undefined);
  });

  it('should run historical release notes', () => {
    const arr = service.currentReleaseNotesContractor;
    expect(arr).toEqual(undefined);
  });

  it('should run historical release notes', () => {
    const arr = service.historicalReleaseNotesDistributor;
    expect(arr).toEqual([]);
  });

  it('should run historical release notes', () => {
    const arr = service.historicalReleaseNotesContractor;
    expect(arr).toEqual([]);
  });

});
