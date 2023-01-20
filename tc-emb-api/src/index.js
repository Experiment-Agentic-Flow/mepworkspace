"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConnectEmbed = exports.destroyListeners = void 0;
let constantValues = {};
let element = {};
let iframetarget = {};
let id = 1;
const nextId = () => {
    id++;
};
const messageEvent = (e) => {
    if (e.data.action === "TC_EMBED_INITIATED" && element.contentWindow) {
        e.stopPropagation();
        element.contentWindow.postMessage({
            action: "ACCESS_TOKEN",
            accessToken: constantValues.accessToken,
            refreshToken: constantValues.refreshToken,
            expiresIn: constantValues.expiresIn,
            projectId: constantValues.projectId,
            rootId: constantValues.rootId,
            folderId: constantValues.folderId,
            projectFeatures: constantValues.projectFeatures,
        }, "*");
    }
    else if (e.data && e.data.action && e.data.action.includes("TC_")) {
        constantValues.controller(e);
    }
};
const getEnivornment = (env = "") => {
    if (env) {
        if (env === "internal") {
            return "web.int";
        }
        else if (env === "testing") {
            return "web.qa";
        }
        else if (env === "stage") {
            return "web.stage";
        }
        else if (env === "prod") {
            return "web";
        }
    }
    return "web";
};
/**
 * Exposed as communicator to the integrator is used to communicate from the integrator to the Trimble Connect Application.
 * The actions allowed are UPDATE_TOKEN, RQ_CHANGE_PROJECT and RQ_CHANGE_FOLDER.
 * The Communicator with action UPDATE_TOKEN is used in two occassions mostly, one to update the token when the Session is invalid. This happens when the TID token / session response is invalid.
 * Other is to update the token when the token passed is null and the initialization never happens. This is to reduce the huzzle in the integrator side. The integrator can just update the token with the help of UPDATE_TOKEN facility and the initialization starts. The reinitialization wont happen when the component is already mounted in the integrator page.
 * @param data is of type IEmbedAcceptEvent
 * @returns void. Nothing is returned.
 */
const iframeCommunicator = (data) => {
    if (data.action === "UPDATE_TOKEN" && data.accessToken) {
        constantValues.accessToken = data.accessToken;
        constantValues.refreshToken = data.refreshToken;
        constantValues.expiresIn = data.expiresIn;
        if (element && Object.keys(element).length === 0 && !element.id)
            exports.ConnectEmbed(constantValues, iframetarget);
        else if (element && element.contentWindow)
            element.contentWindow.postMessage({
                action: "UPDATE_TOKEN",
                accessToken: data.accessToken,
                refreshToken: data.refreshToken,
                expiresIn: data.expiresIn,
            }, "*");
        return;
    }
    if (data.action === "RQ_CHANGE_PROJECT") {
        if (data.projectId && data.rootId) {
            constantValues.projectId = data.projectId;
            constantValues.rootId = data.rootId;
            constantValues.folderId = data.folderId ? data.folderId : data.rootId;
        }
        else {
            return;
        }
    }
    else if (data.action === "RQ_CHANGE_FOLDER") {
        constantValues.folderId = data.folderId;
        if (element && element.contentWindow) {
            const message = { action: "RQ_CHANGE_FOLDER", folderId: data.folderId };
            element.contentWindow.postMessage(message, "*");
            return;
        }
    }
    if (constantValues) {
        element.src = embedRedirection(constantValues);
    }
};
const destroyListeners = () => {
    if (element && element.contentWindow)
        element.contentWindow.postMessage({ action: "DESTROY_EMBED" }, "*");
    window.removeEventListener("message", messageEvent);
};
exports.destroyListeners = destroyListeners;
const embedRedirection = (embedDetails) => {
    const filemgmtSrc = `https://${getEnivornment(embedDetails.env)}.connect.trimble.com/projects/${embedDetails.projectId}
  /data/folder/${embedDetails.folderId}?isEmbedded=true`;
    switch (embedDetails.embed) {
        case "filemgmt":
            return filemgmtSrc;
        case "projects":
            return `https://${getEnivornment(embedDetails.env)}.connect.trimble.com/projects?isEmbedded=true`;
        default:
            return filemgmtSrc;
    }
};
/**
 * Responsible for initializing the iframe in the particular target element. It returns a communicator in both success and failure cases for the integrator to re-initiate the component
 * @param props Type: IEmbed. Only if all the values are passed, the component is embeded.
 * @param target Type: HTMLElement. Target is need to show package where to embed the required component.
 * @returns Returns a promise with communicator function in it. The Communicator Function accepts only data of the interface IEmbedAcceptEvent
 */
const ConnectEmbed = (props, target) => {
    let canContinueEmbed = true;
    if (!target)
        canContinueEmbed = false;
    else
        iframetarget = target;
    if (!props.env)
        props.env = "prod";
    if (!props.folderId)
        props.folderId = props.rootId;
    if (props.embed === "filemgmt" && !props.folderId)
        canContinueEmbed = false;
    constantValues = props;
    if (!props.accessToken || props.accessToken === "null") {
        props.controller({
            data: {
                action: "NO_ACCESSTOKEN",
                message: "Kindly add the access token again using the UPDATE_TOKEN method or reinitialize",
                communicator: iframeCommunicator,
            },
        });
        canContinueEmbed = false;
    }
    nextId();
    if (canContinueEmbed) {
        const iframeElement = window.document.createElement("iframe");
        iframeElement.setAttribute("id", "fmm-tc-emb");
        iframeElement.setAttribute("border", "0");
        iframeElement.width =
            props.dimensions && props.dimensions.width
                ? props.dimensions.width
                : "100%";
        iframeElement.height =
            props.dimensions && props.dimensions.height
                ? props.dimensions.height
                : "700px";
        iframeElement.src = embedRedirection(props);
        iframeElement.setAttribute("sandbox", `allow-scripts allow-modals allow-forms allow-same-origin allow-popups`);
        target.innerHTML = "";
        target.appendChild(iframeElement);
        window.addEventListener("message", messageEvent);
        element = iframeElement;
        const payload = constantValues;
        payload.event_pointer = id;
        payload.communicator = iframeCommunicator;
        return Promise.resolve(payload);
    }
    return Promise.reject({
        error: "Missings Params",
        communicator: iframeCommunicator,
    });
};
exports.ConnectEmbed = ConnectEmbed;
