import { WindowProvider, WindowWrapper } from './window-provider'
import * as $ from 'jquery';

describe('WindowWrapper', () => {

    let windowProvider : WindowProvider;
    beforeEach(() => {
        windowProvider = new WindowProvider();
        // let div = $('<div>');
        // $(document.body).append(div);
    });

    it('get parameters',()=>{
        const windowWrapper = new WindowWrapper(windowProvider.window);
        expect(windowWrapper.window).toBeTruthy();

        expect(windowProvider.window).toBeTruthy();
        expect(windowProvider.location).toBeTruthy();
        expect(windowProvider.opener).toBeNull();
    });

    it('open and close window',()=>{
        expect(windowProvider.open('','')).toBeTruthy();
        expect(windowProvider.close()).toBeUndefined();
    });

    it('onMessage',()=>{
        const messageEvent = (e: MessageEvent)=>{}
        windowProvider.onMessage(messageEvent);
    });

    it('onLoad',()=>{
        const messageEvent = (e: MessageEvent)=>{}
        windowProvider.onLoad(messageEvent);
    });

    it('onBeforeUnloaded',()=>{
        const messageEvent = (e: MessageEvent)=>''
        windowProvider.onBeforeUnloaded(messageEvent);
    });

    it('onResize',()=>{
        const messageEvent = (e: MessageEvent)=>{}
        windowProvider.onResize(messageEvent);
        windowProvider.onResize(messageEvent, true);
    });

    it('get Browser Vertical Scroll Bar Width',()=>{
        const handler = (...args: any[])=>{};
        expect(windowProvider.getBrowserVerticalScrollBarWidth()).toBeGreaterThan(0);
        windowProvider.setTimeout(handler,1000);
        expect(windowProvider.getBrowserVerticalScrollBarWidth()).toBeGreaterThan(0);

    });

    it('get Browser Vertical Scroll Bar height',()=>{
        const handler = (...args: any[])=>{};
        expect(windowProvider.getBrowserHorizonalScrollBarHeight()).toBeGreaterThan(0);
        windowProvider.setTimeout(handler,1000);
        expect(windowProvider.getBrowserHorizonalScrollBarHeight()).toBeGreaterThan(0);

    });
});
