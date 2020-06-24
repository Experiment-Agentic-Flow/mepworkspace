export class StopWatch {
  // Prefer begin/end to start/stop avoiding st
  begin(mark: string) { 
    this.mark = mark;
    this.timeStart = Date.now();
    StopWatch.logWithTime(new Date(this.timeStart), `Begin ${this.mark}`);
  }

  end() { 
    this.timeEnd = Date.now();
    StopWatch.logWithTime(new Date(this.timeEnd), `End ${this.mark}, time used: ${this.timeEnd - this.timeStart} ms`);
  }

  static log(message: string)  {
    StopWatch.logWithTime(new Date(Date.now()), message);
  }

  private static logWithTime(time: Date, message: string) {
    console.log(`${StopWatch.formatTime(time)}: ${message}`);
  }

  private static formatTime(d: Date): string {
    var h = StopWatch.addZero(d.getHours(), 2);
    var m = StopWatch.addZero(d.getMinutes(), 2);
    var s = StopWatch.addZero(d.getSeconds(), 2);
    var ms = StopWatch.addZero(d.getMilliseconds(), 3);
    return h + ":" + m + ":" + s + ":" + ms;
  }

  private static addZero(x: number, n: number) {
    let s = x.toString();
    while (s.length < n) {
      s = "0" + s;
    }
    return s;
  }

  private timeStart: number;
  private timeEnd: number;
  private mark: string;
}