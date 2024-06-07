/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { DotNetRequestMessageService } from "@mep/web-browser-bridge";
import { TestBed } from "@angular/core/testing";
import { HttpClientTestingModule } from "@angular/common/http/testing";
import { CallsService } from "./calls-backend-service";

describe('CallsService', () => {
    let service: CallsService;
    let dotNetRequestMessageService: DotNetRequestMessageService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [HttpClientTestingModule],
            providers: [CallsService],
          });
        service = TestBed.inject(CallsService);
        dotNetRequestMessageService = TestBed.inject(DotNetRequestMessageService);
    });

    it('should send a request to close the window', () => {
        const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
        service.onCloseWindow("testMethod");
        expect(spy).toHaveBeenCalledWith('testMethod');
    });

    it('should send a request to resize window with new width and height', () => {
        const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
        service.onWindowResize("testMethod", 100, 200);
        expect(spy).toHaveBeenCalledWith('testMethod', [200, 100]);
    });

    it('should send a request to resize window with new height', () => {
        const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequestAsync');
        service.onWindowResize("testMethod", 100);
        expect(spy).toHaveBeenCalledWith('testMethod', [100]);
    });
});