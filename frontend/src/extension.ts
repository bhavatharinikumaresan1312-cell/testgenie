import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';

export function activate(context: vscode.ExtensionContext) {
    context.subscriptions.push(
        vscode.commands.registerCommand('extension.showWebsite', () => {
            const panel = vscode.window.createWebviewPanel(
                'myWebsite', // internal ID
                'My Website', // panel title
                vscode.ViewColumn.One,
                { enableScripts: true }
            );

            const webPath = path.join(context.extensionPath, 'web', 'index.html');
            let html = fs.readFileSync(webPath, 'utf8');

            // Replace local links for VS Code webview
            html = html.replace(/(src|href)="(.*?)"/g, (_, attr, src) => {
                const resource = vscode.Uri.file(path.join(context.extensionPath, 'web', src))
                    .with({ scheme: 'vscode-resource' });
                return `${attr}="${resource}"`;
            });

            panel.webview.html = html;
        })
    );
}

export function deactivate() {}