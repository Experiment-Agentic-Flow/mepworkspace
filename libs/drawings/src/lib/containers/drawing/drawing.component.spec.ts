import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DrawingComponent } from './drawing.component';
import { Component, Input, Injectable } from '@angular/core';
import { of } from 'rxjs';
import { Store } from '@ngrx/store';
import { DrawingsConfig } from '../../drawings.config';
import { AppState } from '@hcworkspace/authenticate';

@Component({ selector: 'mep-file-upload', template: '' })
class FileUploadStubComponent {
  @Input() url: string;
  @Input() headers;
}

describe('DrawingComponent', () => {
  let component: DrawingComponent;
  let fixture: ComponentFixture<DrawingComponent>;
  let storeStub: Store<AppState> = <any>{ select() { return of('sessionToken'); } };
  let selectSpy: jasmine.Spy;

  beforeEach(async(() => {
    selectSpy = spyOn(storeStub, 'select').and.callThrough();

    TestBed.configureTestingModule({
      providers: [
        { provide: Store, useValue: storeStub },
        { provide: DrawingsConfig, useValue: { conversionUrl: 'conversion' } }
      ],
      declarations: [ DrawingComponent, FileUploadStubComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DrawingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    it('should assign upload url from settings.', () => {
      expect(component.uploadUrl).toBe('conversion/convert/upload');
    });

    it('should assign headers observable.', () => {
      component.headers$.subscribe(v => {
        expect(v).toEqual({ Authorization: 'Bearer sessionToken' });
      });
    });

    it('should select access token from the store.', () => {
      let selector = selectSpy.calls.mostRecent().args[0];

      let result = selector({ auth: { accessToken: '-accessToken-' } });


      expect(result).toBe('-accessToken-');
    });
  });
});
