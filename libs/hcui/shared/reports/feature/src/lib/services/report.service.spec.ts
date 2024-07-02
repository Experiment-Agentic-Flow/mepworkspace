import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ReportService } from './report.service';
import { HttpClient } from '@angular/common/http';
import { MockService } from 'ng-mocks';

describe('ReportService', () => {
  let service: ReportService;
  let httpMock: HttpTestingController;
  let httpClient: HttpClient;

  beforeEach(() => {
    httpClient = MockService(HttpClient);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ReportService,
        { provide: HttpClient, useValue: httpClient },
      ],
    });
    service = TestBed.inject(ReportService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return the report config when getQuotationEmbedConfig is called', () => {
    const responseExpected = {
      Id: 'a3d45870-7df3-45f8-8e18-1c93f9773c27',
      EmbedUrl:
        'https://app.powerbi.com/rdlEmbed?reportId=a3d45870-7df3-45f8-8e18-1c93f9773c27&config=eyJjbHVzdGVyVXJsIjoiaHR0cHM6Ly9XQUJJLVVTLUVBU1QyLUItUFJJTUFSWS1yZWRpcmVjdC5hbmFseXNpcy53aW5kb3dzLm5ldCIsImVtYmVkRmVhdHVyZXMiOnsidXNhZ2VNZXRyaWNzVk5leHQiOnRydWV9fQ%3d%3d',
      EmbedToken: {
        Token: 'H4sIAAAAAAAEAB2SR66DVgAA7_K3RALTiZQFmI5tenu7RwfTO0S5e36yn82M5u8fC17tALOfP388YcThjd_wZXHJhB2T802kNmMdSo6jW4O7T_WF3L_DQhU0SbxYk_L8G3I-Ubpfc1ghdKSyPwZM5PZP5mXVONvvXn_3srzY5TvqJJai7uFrk7QPfGCwKl1N-TvTVfbtsw954Zj9wW_clOMd65PWmVD663U_YXU3p3p6VVylOEXr94OMS9xQEtJ-eRWt4T1df8r4pTJT5SOJpKR3BKiDDF6bm44fR2fSTTCPh5J-8F1xINwdSHotgR-dF-4Fvm7eIGP0cjpAJBIRlOqViRqlFxKIx6tM6OeCXye5Xa8mYV0KV3XNgW2TJLI-0I4qOrXh458CMzo04h4ZnSOABIhWjCO0qiMJPO1G2R6cz3jQSfc075iHEmABllpRHmXjTFmAkT98GLhdaOPF6HnJNGABSdBNkUZzYFtGZg78_PwAqqtdsx0bjuQG9FwsE9eT6Kil_ulkTlQyJf2kkv1gRpxOLkhUNrm_rjmPBs7YvjSzsIrSy7v8sNhFSz3hgcVHGhnm4IST16r0qH2Oi4SzZXB8hzpoJZ3cGNothvLSetgbUlmgVxlzIt-vCiGrNGRR0cCcj5B31K9lGYxYizOTaWI5NXZHoBVbUUsxMZNtMqZM8Tb5DFl2FO-aJbIySdHCvotjRZ-QUY22phBUlC1uHqcbM69kkA5ykdE2Lh_YVrj9FxVSqIBeHy-D-5TFWFNO39JxcVvjfnKlf5z8aa-nLVQBLwPVD6OWh14O-C9vXCCXmAUIKcn-9fPHz3O-xnUw8ut3fdfcJ-ZJVFmPKDNbvkGO4PinSkkv4uievgLjQTa53xDTZW_TUqt9jcSwSW76ReASf8LnHjr7xUhWHpt7Jjw--1gI-JpTsX4TSvAAzcWhc9ywS7hyehgqLdcdXoO8olQpVBA5CH2IZ1ZLLvk1HmgU6RglJSBxA-PpwA2IQXsKlHmh_LDzuTNuEnYSVSk9Is2VM3iMz9KdYw9GrN1wn6XeV2o0H_cgQsBw2ulZiKQHU5Om4Wfo1QQ-A2Jl5tHEDJ6Bl32Jnd3j6RLN-FthTwhedNoaGaal9oMeivzKJ7mxGLNIfgcBDuFcdIE1YmR6oeQhRGTuaIEK9UBblUUjBFH4lJfbf_2f-RqrfNaC38rUCboIdr0rsgy28tOb8rmr_J9y67KH6zbnv5hsRTMpuUW8Y2LQ3SxT7lWiFNJQIE8A4emzOSJyIxqQWSkaA-zp2XXIZ1UA_2OpHW5ulUK8qkqfH865MoxZttsl8o45NCKzUXGFqXdBvHx1IcpSzsugRJZB29_4aW6ZggLCufs5r5nLENKKHFTDqoOyxAaEaLmVacyoGgTaTOs58eBYUrmNbGyv6SY7Rn1oKIT6wpv7K4914FYxIh6IVPdoF0acFXn5vCE3h5GIkFhSiRCNWeiX-BXwL5lA9hBjviNnMVvmBLNbP1zrXedLdlKhy4hT-_V2S2eu-eFxz0wJuhUlWRCwzJNyuvReZ2RcP4R8V29rn3jl1dywQVkqRb5u-F_mf_4FKyHV3e4FAAA=.eyJjbHVzdGVyVXJsIjoiaHR0cHM6Ly9XQUJJLVVTLUVBU1QyLUItUFJJTUFSWS1yZWRpcmVjdC5hbmFseXNpcy53aW5kb3dzLm5ldCIsImV4cCI6MTcxOTkwMTA5OCwiYWxsb3dBY2Nlc3NPdmVyUHVibGljSW50ZXJuZXQiOnRydWV9',
      },
    }
    let response;
    service.getQuotationEmbedConfig().subscribe(config => {
      response = config;
    });
    expect(response).toEqual(responseExpected);

  });
});
