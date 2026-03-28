"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
var vscode = require("vscode");
var path = require("path");
var fs = require("fs");
function activate(context) {
    context.subscriptions.push(vscode.commands.registerCommand('extension.showFrontend', function () {
        var panel = vscode.window.createWebviewPanel('myFrontend', 'My Frontend', vscode.ViewColumn.One, { enableScripts: true });
        // Path to your built React app index.html
        var webAppPath = path.join(context.extensionPath, '..', 'frontend', 'dist', 'index.html');
        var html = fs.readFileSync(webAppPath, 'utf8');
        // Rewrite local script/style paths
        html = html.replace(/(src|href)="(.*?)"/g, function (_, attr, src) {
            var resource = vscode.Uri.file(path.join(context.extensionPath, '..', 'frontend', 'dist', src))
                .with({ scheme: 'vscode-resource' });
            return "".concat(attr, "=\"").concat(resource, "\"");
        });
        panel.webview.html = html;
    }));
}
function deactivate() { }
