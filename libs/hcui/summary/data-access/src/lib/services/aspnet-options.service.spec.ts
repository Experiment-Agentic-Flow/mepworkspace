import { TestBed } from '@angular/core/testing';
import { SummaryDataAccessConfig } from '../..';
import { AspNetOptionsService, aspNetOptions } from './aspnet-options.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('AspNet Options Service', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AspNetOptionsService, { provide: SummaryDataAccessConfig, useValue: {} }]
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(AspNetOptionsService);
    expect(subject).toBeTruthy();
  });

  it('should get aspnet options', () => {
    const subject = TestBed.inject(AspNetOptionsService);
    const result = subject.getOptions('testToken');

    expect(result).not.toBeNull();
  });

  it('should set the accessToken and content type on the onBeforeSend method', () => {
    const subject = TestBed.inject(AspNetOptionsService);

    const options = { headers: {} };
    const result = subject.onBeforeSend('', options, 'testToken');
    expect(result.headers['Authorization']).toEqual('testToken');
  });
});
