# Kotlin Test Runner

A Cursor/VS Code extension that adds inline **Run** and **Debug** buttons next to `@Test` annotations in Kotlin files — similar to IntelliJ's gutter icons.

## Features

- **▶ Run** / **🐛 Debug** code lenses above each `@Test`-annotated method
- **▶ Run All Tests** code lens above the test class declaration
- Runs tests via `./gradlew test --tests '...'` in a dedicated terminal
- Debug mode uses `--debug-jvm` so you can attach a remote debugger

## Installation

```bash
npm install
npm run package
cursor --install-extension kotlin-test-runner-1.0.0.vsix
```

Or in one step:

```bash
npm install && npm run install-ext
```

Then reload the Cursor window (`Cmd+Shift+P` → "Developer: Reload Window").

## Usage

Open any `.kt` file containing JUnit `@Test` annotations. Code lenses appear automatically:

```
▶ Run All Tests
class MyTest {

    ▶ Run | 🐛 Debug
    @Test
    fun testSomething() { ... }
}
```

Clicking **Run** executes:
```bash
./gradlew test --tests 'package.MyTest.testSomething'
```

## Requirements

- A Gradle project with Kotlin and JUnit 5
- The `kotlin` language mode must be active (install the `fwcd.kotlin` extension)

## Project Structure
```
kotlin-test-runner/
├── .git/
├── .gitignore
├── .vscodeignore
├── README.md
├── extension.js        ← the extension logic
├── node_modules/
└── package.json        ← metadata + build scripts
```
## Installation
```
npm run install-ext
```

## Should look like this 
<img width="110" height="48" alt="image" src="https://github.com/user-attachments/assets/ae0e61aa-fef9-43a2-8aff-f346b843ca2b" /> - to run all tests

<img width="150" height="76" alt="image" src="https://github.com/user-attachments/assets/aedd0d44-8d4f-4a63-bcb9-3e98aa812a88" /> - to run individual test

