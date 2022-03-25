/**
 * @param EmbedType This can be either 'filemgmt' for file management component or 'viewer' for embedding the Drawing Viewer. However, the Drawing Viewer is not completely embeddable at the moment.
 */
export type EmbedType = "filemgmt" | "viewer" | "projects";

/**
 * These are the embedded project page features which is used in IEmbed
 */
export interface projectEmbedFeatures {
  /** Optional Field. Region value can be passed based on that region dropdown is shown/hidden */
  enableRegion?: string;
  /** Optional Field. New project can be off/on based on that new project button is shown/hidden */
  enableNewProject?: boolean;
  /** Optional Field. Clone project can be off/on based on that clone project option is shown/hidden */
  enableCloneProject?: boolean;
  /** Optional Field. Leave project can be off/on based on that leave project option is shown/hidden */
  enableLeaveProject?: boolean;
  /** Optional Field. Thumbnail can be off/on based on that thumbnail of project is shown/hidden */
  enableThumbnail?: boolean;
  /** Optional Field. View mode value can be passed based on that view mode of project is changed */
  embedViewMode?: string;
}

/**
 * These are the parameters accepeted as the first argument in the ConnectEmbed function.
 */
export interface IEmbed {
  /** Dimensions of the trimble connect file management  */
  dimensions?: { width: string; height: string };
  /** Mandatory Field. The User's access token (TID Access Token) is to be passed from the parent application, if not the component will not be loaded  */
  accessToken: string;
  /** Optional Field. Refresh token if passed TCWEB will handle refreshing the access token and pass back whenever the tokens are refreshed. */
  refreshToken?: string;
  /** Optional Field. ExpiresIn the access token expiry time. */
  expiresIn?: number;
  /** Mandatory Field. Project ID that has to be loaded is to be passed here */
  projectId: string;
  /** Mandatory Field. Project's Root ID that has to be loaded is to be passed here. It is required by the folder tree to load  */
  rootId: string;
  /** Mandatory Field. What componenet to be loaded is defined here. However, right now only the File Management is available, so pass 'filemgmt'. Once other options are avilable, the code for the components will be displayed here  */
  embed: EmbedType;
  /** Optional Field. The TC File management component can be loaded in a different folder instead of the root folder if the proper folder ID is passed. By default it takes the root ID */
  folderId?: string;
  /** Optional Field. The Integrator can pass stage / prod environment values here. By default prod is taken. */
  env?: "internal" | "testing" | "stage" | "prod";
  /** Mandatory Field. Controller will be the function to which all the data shall be passed in case there is no access token or access token is null. */
  controller: (data: any) => void;
  /**Optional Checkboxes. These features can be turned on/off based on that elements are shown/hidden */
  projectFeatures?: projectEmbedFeatures;
}

/**
 * These are the parameters accepeted in the object when passed to the communicator function, received in the promise.
 */
export interface IEmbedAcceptEvent {
  /** What action the integrator is trying to perform. It can be UPDATE_TOKEN | RQ_CHANGE_PROJECT | RQ_CHANGE_FOLDER  */
  action: string;
  /** If the Token has expired or passed as null string then the accessToken param can be used to send the token along with UPDATE_TOKEN action  */
  accessToken: string;
  /** Token to refresh the access token */
  refreshToken?: string;
  /** The access token expiry */
  expiresIn?: number;
  /** If the integrator wants to change the current folder, folderId param can be used to sent along with RQ_CHANGE_FOLDER action */
  folderId?: string;
  /** If the integrator wants to change the current project, they can pass the projectId param along with the RQ_CHANGE_PROJECT action  */
  projectId?: string;
  /** If the integrator wants to change the current project, they can pass the rootId along with projectId param and the RQ_CHANGE_PROJECT action  */
  rootId?: string;
  /** If the integrator wants to change the current project features, they can pass the values*/
  projectFeatures?: projectEmbedFeatures;
}

let constantValues: IEmbed = {} as IEmbed;
let element: HTMLIFrameElement = {} as HTMLIFrameElement;
let iframetarget: HTMLElement = {} as HTMLElement;
let id = 1;

const nextId = () => {
  id++;
};

const messageEvent = (e: MessageEvent) => {
  if (e.data.action === "TC_EMBED_INITIATED" && element.contentWindow) {
    e.stopPropagation();
    element.contentWindow.postMessage(
      {
        action: "ACCESS_TOKEN",
        accessToken: constantValues.accessToken,
        refreshToken: constantValues.refreshToken,
        expiresIn: constantValues.expiresIn,
        projectId: constantValues.projectId,
        rootId: constantValues.rootId,
        folderId: constantValues.folderId,
        projectFeatures: constantValues.projectFeatures,
      },
      "*"
    );
  } else if (e.data && e.data.action && e.data.action.includes("TC_")) {
    constantValues.controller(e);
  }
};

const getEnivornment = (env: string = "") => {
  if (env) {
    if (env === "internal") {
      return "web.int";
    } else if (env === "testing") {
      return "web.qa";
    } else if (env === "stage") {
      return "web.stage";
    } else if (env === "prod") {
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
const iframeCommunicator = (data: IEmbedAcceptEvent): void => {
  if (data.action === "UPDATE_TOKEN" && data.accessToken) {
    constantValues.accessToken = data.accessToken;
    constantValues.refreshToken = data.refreshToken;
    constantValues.expiresIn = data.expiresIn;
    if (element && Object.keys(element).length === 0 && !element.id)
      ConnectEmbed(constantValues, iframetarget);
    else if (element && element.contentWindow)
      element.contentWindow.postMessage(
        {
          action: "UPDATE_TOKEN",
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
          expiresIn: data.expiresIn,
        },
        "*"
      );
    return;
  }
  if (data.action === "RQ_CHANGE_PROJECT") {
    if (data.projectId && data.rootId) {
      constantValues.projectId = data.projectId;
      constantValues.rootId = data.rootId;
      constantValues.folderId = data.folderId ? data.folderId : data.rootId;
    } else {
      return;
    }
  } else if (data.action === "RQ_CHANGE_FOLDER") {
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

export const destroyListeners = () => {
  if (element && element.contentWindow)
    element.contentWindow.postMessage({ action: "DESTROY_EMBED" }, "*");
  window.removeEventListener("message", messageEvent);
};

const embedRedirection = (embedDetails: IEmbed) => {
  const filemgmtSrc = `https://${getEnivornment(embedDetails.env)}.connect.trimble.com/projects/${embedDetails.projectId}
  /data/folder/${embedDetails.folderId}?isEmbedded=true`;
  switch (embedDetails.embed) {
    case "filemgmt":
      return filemgmtSrc;
    case "projects":
      return `https://${getEnivornment(embedDetails.env)}.connect.trimble.com/projects?isEmbedded=true`
    default:
      return filemgmtSrc;
  }
}

/**
 * Responsible for initializing the iframe in the particular target element. It returns a communicator in both success and failure cases for the integrator to re-initiate the component
 * @param props Type: IEmbed. Only if all the values are passed, the component is embeded.
 * @param target Type: HTMLElement. Target is need to show package where to embed the required component.
 * @returns Returns a promise with communicator function in it. The Communicator Function accepts only data of the interface IEmbedAcceptEvent
 */

export const ConnectEmbed = (
  props: IEmbed,
  target: HTMLElement
): Promise<any> => {
  let canContinueEmbed = true;
  if (!target) canContinueEmbed = false;
  else iframetarget = target;
  if (!props.env) props.env = "prod";
  if (!props.folderId) props.folderId = props.rootId;
  if (props.embed === "filemgmt" && !props.folderId) canContinueEmbed = false;
  constantValues = props;
  if (!props.accessToken || props.accessToken === "null") {
    props.controller({
      data: {
        action: "NO_ACCESSTOKEN",
        message:
          "Kindly add the access token again using the UPDATE_TOKEN method or reinitialize",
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
    iframeElement.setAttribute(
      "sandbox",
      `allow-scripts allow-modals allow-forms allow-same-origin allow-popups`
    );
    target.innerHTML = "";
    target.appendChild(iframeElement);
    window.addEventListener("message", messageEvent);
    element = iframeElement;
    const payload: any = constantValues;
    payload.event_pointer = id;
    payload.communicator = iframeCommunicator;
    return Promise.resolve(payload);
  }
  return Promise.reject({
    error: "Missings Params",
    communicator: iframeCommunicator,
  });
};
