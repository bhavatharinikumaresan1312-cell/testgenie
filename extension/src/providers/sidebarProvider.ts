import * as fs from 'fs';
import * as path from 'path';
import * as vscode from 'vscode';

export class TestGenSidebarProvider implements vscode.WebviewViewProvider {
    constructor(private readonly extensionUri: vscode.Uri) {}

    resolveWebviewView(webviewView: vscode.WebviewView): void {
        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [vscode.Uri.joinPath(this.extensionUri, '..', 'frontend', 'dist')]
        };
        webviewView.webview.html = this.getHtmlForWebview(webviewView.webview);
    }

    public getHtmlForWebview(webview: vscode.Webview): string {
        const webAppPath = path.join(this.extensionUri.fsPath, '..', 'frontend', 'dist', 'index.html');
        let html = fs.readFileSync(webAppPath, 'utf8');

        html = html.replace(/(src|href)="(.*?)"/g, (_, attr: string, src: string) => {
            if (!src || /^(https?:|data:|mailto:|#)/.test(src)) {
                return `${attr}="${src}"`;
            }

            const resource = webview.asWebviewUri(
                vscode.Uri.file(path.join(this.extensionUri.fsPath, '..', 'frontend', 'dist', src))
            );

            return `${attr}="${resource}"`;
        });

        return html;
    }
}
