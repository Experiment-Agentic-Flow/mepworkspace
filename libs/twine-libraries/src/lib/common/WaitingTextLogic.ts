export class WaitingTextLogic {
    public waiting: boolean;
    private _dotDotDot: string;
    private _intervalId: NodeJS.Timer;
    private _messageBase: string;
    public message: string;
    public intervalMilli: number;

    constructor(_messageBase: string) {
        this._messageBase = _messageBase;
        this._dotDotDot = "";
        this.waiting = false;
        this.message = this._messageBase + this._dotDotDot;
        this.intervalMilli = 750;
    }

    public start(delayedDisplay: number = 0) {
        this._dotDotDot = "";
        setTimeout(() => {
            this.waiting = true;
            this._intervalId = setInterval(() => {
                if (this._dotDotDot.length == 3)
                    this._dotDotDot = ""
                else
                    this._dotDotDot += "."

                this.message = this._messageBase + this._dotDotDot;
            }, this.intervalMilli);
        }, delayedDisplay)
    }

    public stop() {
        this.waiting = false;
        clearInterval(this._intervalId);
    }
}
