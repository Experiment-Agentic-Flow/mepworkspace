import { a0 as l, a2 as t, a1 as r, a3 as d } from "./index-8Bfg8Jc0.js";
const n = (o) => {
  var e, i, s;
  return r(
    "svg",
    { class: `upload-cloud ${o.pressed ? "pressed" : ""}`, fill: (e = o.color) !== null && e !== void 0 ? e : "currentColor", height: (i = o.size) !== null && i !== void 0 ? i : 16, onClick: o.onClick, viewBox: "0 0 24 24", width: (s = o.size) !== null && s !== void 0 ? s : 16 },
    r("path", { d: "M19.93 11.12c.04-.29.07-.57.07-.87C20 6.8 17.2 4 13.75 4c-2.53 0-4.7 1.5-5.68 3.66-.42-.1-.86-.16-1.32-.16C3.57 7.5 1 10.07 1 13.25S3.57 19 6.75 19H19c2.21 0 4-1.79 4-4a3.99 3.99 0 0 0-3.07-3.88Zm-4.41 1.31h-1.96V17c0 .27-.22.5-.5.5h-2.11c-.27 0-.5-.23-.5-.5v-4.57H8.48c-.23 0-.35-.28-.18-.44l3.35-3.35c.2-.2.51-.2.71 0l3.35 3.35c.16.16.05.44-.18.44Z" })
  );
}, a = (o) => {
  var e, i, s;
  return r(
    "svg",
    { class: `icon-cancel ${o.pressed ? "pressed" : ""}`, fill: (e = o.color) !== null && e !== void 0 ? e : "currentColor", height: (i = o.size) !== null && i !== void 0 ? i : 16, onClick: o.onClick, viewBox: "0 0 32 32", width: (s = o.size) !== null && s !== void 0 ? s : 16 },
    r("path", { d: "M21.3027,10.6973a1.503,1.503,0,0,0-2.1211,0L16,13.8789l-3.1821-3.1816a1.5,1.5,0,0,0-2.1211,2.1211L13.8789,16l-3.1821,3.1816a1.5012,1.5012,0,0,0,0,2.1211,1.5363,1.5363,0,0,0,2.1211,0L16,18.1211l3.1816,3.1816a1.5,1.5,0,1,0,2.1211-2.1211L18.1211,16l3.1816-3.1816A1.5012,1.5012,0,0,0,21.3027,10.6973Z" }),
    r("path", { d: "M16,2A14,14,0,1,0,30,16,14.0158,14.0158,0,0,0,16,2Zm0,26A12,12,0,1,1,28,16,12.0134,12.0134,0,0,1,16,28Z" })
  );
}, h = '.modus-file-dropzone{color:var(--modus-body-color, #252a2e);display:flex;flex-direction:column;font-family:"Open Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"}.modus-file-dropzone input{display:none}.modus-file-dropzone .header{align-items:start;display:flex;flex-direction:column}.modus-file-dropzone .header label{font-size:1.5rem;font-weight:600;margin-bottom:0.5rem}.modus-file-dropzone .header span{margin-bottom:0.5rem}.modus-file-dropzone .dropzone{align-items:center;background-color:var(--modus-file-upload-dropzone-bg, rgba(241, 241, 246, 0.8));border:0.125rem dashed var(--modus-file-upload-dropzone-border-color, #6a6e79);border-radius:0.25rem;color:var(--modus-file-upload-dropzone-color, #6a6e79);display:flex;flex-direction:column;justify-content:center;padding:0.75rem 1rem}.modus-file-dropzone .dropzone.browse{color:var(--modus-file-upload-dropzone-browse-color, #0063a3)}.modus-file-dropzone .dropzone.browse:hover{cursor:pointer}.modus-file-dropzone .dropzone.highlight{background-color:var(--modus-file-upload-dropzone-highlight-bg, #dcedf9);border-color:var(--modus-file-upload-dropzone-highlight-border-color, #0063a3);color:var(--modus-file-upload-dropzone-highlight-color, #0063a3)}.modus-file-dropzone .dropzone.highlight svg{fill:var(--modus-file-upload-dropzone-highlight-color, #0063a3)}.modus-file-dropzone .dropzone.error{background-color:var(--modus-file-upload-dropzone-error-bg, #fbd4d7);border-color:var(--modus-file-upload-dropzone-error-border-color, #ab1f26);color:var(--modus-file-upload-dropzone-error-color, #ab1f26)}.modus-file-dropzone .dropzone.error svg{fill:var(--modus-file-upload-dropzone-error-color, #ab1f26)}.modus-file-dropzone .dropzone.disabled{background-color:var(--modus-file-upload-dropzone-disabled-bg, #f1f1f6);border-color:var(--modus-file-upload-dropzone-disabled-border-color, #6a6e79);color:var(--modus-file-upload-dropzone-disabled-color, #6a6e79);cursor:not-allowed}.modus-file-dropzone .dropzone.disabled svg{fill:var(--modus-file-upload-dropzone-disabled-svg-color, #b7b9c3)}.modus-file-dropzone .dropzone.disabled.browse{color:var(--modus-file-upload-dropzone-disabled-color, #6a6e79);cursor:not-allowed}.modus-file-dropzone .dropzone .error-messages{align-items:center;display:flex;flex-direction:column;gap:0.5rem}.modus-file-dropzone .dropzone svg{fill:var(--modus-file-upload-dropzone-color, #6a6e79);margin-bottom:0.25rem}', u = h, p = class {
  constructor(o) {
    l(this, o), this.files = t(this, "files"), this.onDragLeave = (e) => {
      this.fileDraggedOver = !1, e.preventDefault();
    }, this.onDragOver = (e) => {
      this.error || this.disabled || (this.fileDraggedOver = !0, e.preventDefault());
    }, this.onDrop = (e) => {
      this.disabled || (this.fileDraggedOver = !1, e.preventDefault(), this.dropzoneFiles = [...this.dropzoneFiles, ...Array.from(e.dataTransfer.files)], this.updateDropzoneState(), this.files.emit([this.dropzoneFiles, this.error]), this.fileInput.value = null);
    }, this.onFileChange = () => {
      this.dropzoneFiles = [...this.dropzoneFiles, ...Array.from(this.fileInput.files)], this.updateDropzoneState(), this.files.emit([this.dropzoneFiles, this.error]), this.fileInput.value = null;
    }, this.openBrowse = () => {
      this.fileInput.click();
    }, this.reset = () => {
      this.dropzoneFiles = [], this.error = null, this.errorMessageTop = "", this.errorMessageBottom = "", this.files.emit([this.dropzoneFiles, this.error]);
    }, this.updateDropzoneState = () => {
      if (!this.multiple && this.dropzoneFiles.length > 1) {
        this.error = "maxFileCount", this.errorMessageTop = "Multiple files are not allowed.";
        return;
      }
      if (this.maxFileCount && this.maxFileCount < this.dropzoneFiles.length) {
        this.error = "maxFileCount", this.errorMessageTop = `You can only upload ${this.maxFileCount} ${this.maxFileCount > 1 ? "files" : "file"}.`;
        return;
      }
      if (this.dropzoneFiles.some((i) => i.name.length > this.maxFileNameLength)) {
        this.error = "maxFileNameLength", this.errorMessageTop = `File name exceeds length limit: ${this.dropzoneFiles.find((i) => i.name.length > this.maxFileNameLength).name}`;
        return;
      }
      const e = this.dropzoneFiles.reduce((i, s) => i + s.size, 0);
      if (this.maxTotalFileSizeBytes && this.maxTotalFileSizeBytes < e) {
        this.error = "maxTotalFileSize", this.errorMessageTop = "File exceeds size limit.", this.errorMessageBottom = `You can only upload a total file size of ${this.maxTotalFileSizeBytes} bytes.`;
        return;
      }
      this.error = null, this.errorMessageTop = "", this.errorMessageBottom = "";
    }, this.dropzoneFiles = [], this.error = null, this.fileDraggedOver = !1, this.acceptFileTypes = void 0, this.ariaLabel = void 0, this.description = void 0, this.dropzoneHeight = void 0, this.dropzoneWidth = void 0, this.fileDraggedOverInstructions = "Drag files here.", this.includeStateIcon = !0, this.label = void 0, this.instructions = "Drag files here or browse to upload.", this.maxFileCount = void 0, this.maxFileNameLength = void 0, this.maxTotalFileSizeBytes = void 0, this.multiple = !0, this.disabled = void 0;
  }
  elementKeydownHandler(o) {
    switch (o.code) {
      case "Enter":
        this.fileInput.click();
        break;
    }
  }
  /** Add a file to the dropzone. */
  async addFile(o) {
    this.dropzoneFiles.push(o), this.updateDropzoneState(), this.files.emit([this.dropzoneFiles, this.error]);
  }
  /** Get the dropzone's error. */
  async getError() {
    return this.error;
  }
  /** Get the dropzone's files. */
  async getFiles() {
    return this.dropzoneFiles;
  }
  /** Remove a file from the dropzone. */
  async removeFile(o) {
    const e = this.dropzoneFiles.find((s) => s.name === o), i = this.dropzoneFiles.indexOf(e);
    i > -1 && (this.dropzoneFiles.splice(i, 1), this.dropzoneFiles = [...this.dropzoneFiles]), this.updateDropzoneState(), this.files.emit([this.dropzoneFiles, this.error]);
  }
  render() {
    let o;
    return this.error || (o = this.fileDraggedOver ? this.fileDraggedOverInstructions : this.instructions), r(d, { key: "ccbc462d1c405e1c6d1a9db0104f66dc7211c9a8", "aria-label": this.ariaLabel, role: "button", "aria-disabled": this.disabled ? "true" : void 0 }, r("div", { key: "c8d89fbe476545c814b49c9f82bccde63940739b", class: "modus-file-dropzone" }, r("input", { key: "8951ee9b696a10dd55274a6b8976898518c10d01", onChange: this.onFileChange, multiple: this.multiple, ref: (e) => this.fileInput = e, type: "file", disabled: this.disabled, accept: this.acceptFileTypes }), r("div", { key: "38dae7ac9e5ec805beed876fdfb2ab367524355f", class: "header" }, r("label", { key: "5aff79b23e40ba2f46f6fb1251539bdcf8e406f3" }, this.label), r("span", { key: "31c457b0c3b4b9d4c497f8ee73f3e752b8c16d46" }, this.description)), r("div", { key: "5147cf8915b649f6f6293fac7967e758b9ad8d4d", class: {
      dropzone: !0,
      error: !!this.error,
      highlight: this.fileDraggedOver,
      disabled: this.disabled,
      browse: !this.error && !this.fileDraggedOver
    }, onDragLeave: (e) => this.onDragLeave(e), onDragOver: (e) => this.onDragOver(e), onDrop: (e) => this.onDrop(e), onClick: this.error ? void 0 : this.openBrowse, style: { height: this.dropzoneHeight, width: this.dropzoneWidth }, tabIndex: 0 }, this.includeStateIcon && (this.error ? r(a, { size: "36" }) : r(n, { size: "36" })), o, this.error && r("div", { class: "error-messages", role: "alert" }, this.errorMessageTop && r("span", null, this.errorMessageTop), this.errorMessageBottom && r("span", null, this.errorMessageBottom), r("modus-button", { "button-style": "outline", color: "secondary", onClick: this.reset }, "Reset")))));
  }
};
p.style = u;
export {
  p as modus_file_dropzone
};
