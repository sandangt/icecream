# Icecream Shop UI

## Installation

```bash
> pnpm install
```

## Running dev mode

```bash
> pnpm install
```

## Debug

- To debug server-side code, paste below script to .vscode/launch.json file

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "debug server-side",
      "type": "node",
      "request": "launch",
      "runtimeExecutable": "${workspaceFolder}/node_modules/.bin/next",
      "runtimeArgs": ["dev", "-p", "34000", "--turbopack"],
      "envFile": "${workspaceFolder}/.env"
    }
  ]
}
```

## VSCode Extensions (`.vscode/extensions.json)

```json
{
  "recommendations": ["VoidZero.vite-plus-extension-pack"]
}
```

## VScode folder settings.json

```json
{
  "editor.defaultFormatter": "oxc.oxc-vscode",
  "[javascript]": {
    "editor.defaultFormatter": "oxc.oxc-vscode"
  },
  "[javascriptreact]": {
    "editor.defaultFormatter": "oxc.oxc-vscode"
  },
  "[typescript]": {
    "editor.defaultFormatter": "oxc.oxc-vscode"
  },
  "[typescriptreact]": {
    "editor.defaultFormatter": "oxc.oxc-vscode"
  },
  "[json]": { "editor.defaultFormatter": "oxc.oxc-vscode" },
  "editor.formatOnSave": true,
  "editor.formatOnSaveMode": "file",
  "editor.codeActionsOnSave": {
    "source.fixAll.oxc": "explicit"
  },
  "oxc.fmt.configPath": "./vite.config.ts",
  "oxc.fmt.disableNestedConfig": true
}
```
