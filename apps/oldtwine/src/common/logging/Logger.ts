export class Logger {
    static disableLogToConsole: boolean = true;

    static log(text: string) {
        if (!Logger.disableLogToConsole) {
            console.log(text);
        }
    }

    static assert(assertion: boolean, description?: string) {
        if (!assertion) {
            if (typeof description === "undefined")
                description = "";

            try {
                let x: any;
                const y = x["nothing"];
            } catch (e) {
                const callStack = new Array<string>();
                let tryCallee = true;
                if (e.stack) {
                    const lines = e.stack.split("\n");
                    for (let ix = 0; ix < lines.length; ix++) {
                        if (lines[ix].indexOf("(") >= 0) {//match(/^\s*[A-Za-z0-9\-_\$]+\(/)) {
                            callStack.push(lines[ix]);
                        }
                    }
                    //Remove top entry
                    callStack.shift();
                    tryCallee = false;
                }
                else if (e.message) {
                    const lines = e.stack.split("\n");
                    for (let ix = 0; ix < lines.length; ix++) {
                        if (lines[ix].indexOf("(") >= 0) {//match("/^\s*[A-Za-z0-9\-_\$]+\(/")) {
                            let entry = lines[ix];
                            //Append next line also since it has the file info
                            if (lines[ix + 1]) {
                                entry += ' at ' + lines[ix + 1];
                                ix++;
                            }
                            callStack.push(entry);
                        }
                    }

                    //Remove top entry
                    callStack.shift();
                    tryCallee = false;
                }

                if (tryCallee && arguments.callee) { //IE and Safari
                    let currentFunction = arguments.callee.caller;
                    while (currentFunction) {
                        const fn = currentFunction.toString();
                        const fname = fn.substring(fn.indexOf("function") + 8, fn.indexOf('')) || 'anonymous';
                        callStack.push(fname);
                        currentFunction = currentFunction.caller;
                    }
                }

                if (!Logger.disableLogToConsole) {
                    console.log("assert occurred:" + description);
                    if (callStack.length) {
                        let stackInOneLine = "";
                        callStack.forEach((entry) => { stackInOneLine += entry + "\t"; });
                        console.log("        " + stackInOneLine);
                    }
                }

            }
        }
    }
}