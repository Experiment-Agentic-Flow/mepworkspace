export default class CallbackHandler {
    static invoke = function(funcargs: any){
        console.log('callback handler not set.');
    };

    static setCallbackHandler(handler: any){
        this.invoke = handler;
    }

    //todo refactor to use standard callback invoke method

    static linkedViewInitialPointPlaced: any;
    static linkedViewSecondaryPointPlaced: any;
    static deleteRemoteAnnotationById: any;
}