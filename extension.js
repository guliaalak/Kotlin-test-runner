const vscode = require('vscode');

class KotlinTestCodeLensProvider {
  constructor() {
    this._onDidChangeCodeLenses = new vscode.EventEmitter();
    this.onDidChangeCodeLenses = this._onDidChangeCodeLenses.event;
  }

  provideCodeLenses(document) {
    if (!document.fileName.endsWith('.kt')) return [];

    const text = document.getText();
    const lines = text.split('\n');
    const lenses = [];

    const packageName = this._extractPackage(lines);
    const className = this._extractClassName(lines);
    if (!className) return [];

    const fqcn = packageName ? `${packageName}.${className}` : className;

    // Class-level lens
    for (let i = 0; i < lines.length; i++) {
      const classMatch = lines[i].match(/^\s*class\s+(\w+)/);
      if (classMatch && classMatch[1] === className) {
        const range = new vscode.Range(i, 0, i, lines[i].length);
        lenses.push(new vscode.CodeLens(range, {
          title: '$(play) Run All Tests',
          command: 'kotlinTestRunner.runTestClass',
          arguments: [fqcn],
          tooltip: `Run all tests in ${className}`
        }));
        break;
      }
    }

    // Method-level lenses
    for (let i = 0; i < lines.length; i++) {
      if (!this._isTestAnnotation(lines, i)) continue;

      const methodInfo = this._findMethodAfterAnnotation(lines, i);
      if (!methodInfo) continue;

      const range = new vscode.Range(i, 0, i, lines[i].length);

      lenses.push(new vscode.CodeLens(range, {
        title: '$(play) Run',
        command: 'kotlinTestRunner.runTest',
        arguments: [fqcn, methodInfo.name],
        tooltip: `Run ${methodInfo.name}`
      }));

      lenses.push(new vscode.CodeLens(range, {
        title: '$(debug-alt) Debug',
        command: 'kotlinTestRunner.debugTest',
        arguments: [fqcn, methodInfo.name],
        tooltip: `Debug ${methodInfo.name}`
      }));
    }

    return lenses;
  }

  _extractPackage(lines) {
    for (const line of lines) {
      const match = line.match(/^\s*package\s+([\w.]+)/);
      if (match) return match[1];
    }
    return '';
  }

  _extractClassName(lines) {
    for (const line of lines) {
      const match = line.match(/^\s*(?:open\s+|abstract\s+)?class\s+(\w+)/);
      if (match) return match[1];
    }
    return null;
  }

  _isTestAnnotation(lines, index) {
    const trimmed = lines[index].trim();
    return trimmed === '@Test' || trimmed.startsWith('@Test ') || trimmed.startsWith('@Test(');
  }

  _findMethodAfterAnnotation(lines, annotationIndex) {
    for (let i = annotationIndex + 1; i < Math.min(annotationIndex + 5, lines.length); i++) {
      const match = lines[i].match(/^\s*(?:fun)\s+(\w+)\s*\(/);
      if (match) return { name: match[1], line: i };
      if (lines[i].trim().startsWith('@')) continue;
      if (lines[i].trim() === '') continue;
      break;
    }
    return null;
  }
}

function activate(context) {
  const provider = new KotlinTestCodeLensProvider();

  context.subscriptions.push(
    vscode.languages.registerCodeLensProvider(
      { language: 'kotlin', scheme: 'file' },
      provider
    )
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('kotlinTestRunner.runTest', (fqcn, methodName) => {
      const terminal = getOrCreateTerminal();
      terminal.show();
      terminal.sendText(`./gradlew test --tests '${fqcn}.${methodName}'`);
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('kotlinTestRunner.debugTest', (fqcn, methodName) => {
      const terminal = getOrCreateTerminal();
      terminal.show();
      terminal.sendText(`./gradlew test --tests '${fqcn}.${methodName}' --debug-jvm`);
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('kotlinTestRunner.runTestClass', (fqcn) => {
      const terminal = getOrCreateTerminal();
      terminal.show();
      terminal.sendText(`./gradlew test --tests '${fqcn}'`);
    })
  );
}

function getOrCreateTerminal() {
  const existing = vscode.window.terminals.find(t => t.name === 'Kotlin Tests');
  if (existing) return existing;
  return vscode.window.createTerminal('Kotlin Tests');
}

function deactivate() {}

module.exports = { activate, deactivate };
