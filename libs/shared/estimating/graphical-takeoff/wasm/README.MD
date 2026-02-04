This library is written in [Rust](https://rust-lang.org/) and compiles to [WebAssembly](https://developer.mozilla.org/en-US/docs/WebAssembly). This includes highly optimized code for some Shared Graphical Takeoff functions.

The compiled WebAssembly module is copied to `/assets/estimation/sgto_bg.wasm`. The `pkg` folder here contains the JavaScript code that can initialize this module, which is exported as `@hcworkspace/shared/estimating/graphical-takeoff/wasm` for other libraries to make use of.

Currently, changes to the source code (`src/lib.rs`) are built manually and the resulted files are committed to git. In other words, we currently do not expect the build agent and every developer to have Rust toolchain installed.

# How to build

## Install Rust

https://rust-lang.org/tools/install/

## Build

The main `package.json` of mepworkspace includes a script that builds this library and copies the wasm file into assets:

```bash
npm run build:sgto-wasm
```

# Learn Rust

Learn the Rust programming language:

- https://rust-lang.org/learn/ (I recommend ["the book"](https://doc.rust-lang.org/book/ch00-00-introduction.html#who-this-book-is-for))

Learn more about how Rust compiles to WebAssembly:

- https://developer.mozilla.org/en-US/docs/WebAssembly/Guides/Rust_to_Wasm
