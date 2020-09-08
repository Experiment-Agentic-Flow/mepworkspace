const MergeIntoSingleFilePlugin = require("webpack-merge-and-include-globally");
const RemovePlugin = require("remove-files-webpack-plugin");
const path = require("path");
const globby = require("globby");

// Need fake entry/output files in order for webpack to run the config
// The real processing and output happens in MergeIntoSingleFilePlugin
// The fake output file is removed later
const fakeEntryFile = path.resolve(__dirname, "fakeEntry.js");
const fakeOutFileName = "fakeBundle.js";
const outDir = path.resolve(__dirname, "dist");

// Match the order of the files to the order that the gulp src() and order() did
const classFilePaths = globby.sync(["src/**/*.class.js"]);
const otherFilePaths = globby.sync(["src/**/*.js", "!src/**/*.class.js"]);
const allFilePaths = [...classFilePaths, ...otherFilePaths.sort()];

module.exports = {
  entry: fakeEntryFile,
  mode: "none",
  output: { path: outDir, filename: fakeOutFileName },
  plugins: [
    new MergeIntoSingleFilePlugin({
      files: { "mep.canvas.js": allFilePaths }
    }),
    new RemovePlugin({
      after: { root: outDir, include: [fakeOutFileName] }
    })
  ]
};