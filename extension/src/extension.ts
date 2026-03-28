import * as vscode from 'vscode';
import { TestGenSidebarProvider } from './providers/sidebarProvider';

export function activate(context: vscode.ExtensionContext) {
    const sidebarProvider = new TestGenSidebarProvider(context.extensionUri);
    context.subscriptions.push(
        vscode.window.registerWebviewViewProvider('myFrontendWebview', sidebarProvider)
    );

    const openPanel = () => {
        const panel = vscode.window.createWebviewPanel(
            'myFrontend',
            'My Frontend',
            vscode.ViewColumn.One,
            { enableScripts: true }
        );
        panel.webview.options = {
            enableScripts: true,
            localResourceRoots: [vscode.Uri.joinPath(context.extensionUri, '..', 'frontend', 'dist')]
        };
        panel.webview.html = sidebarProvider.getHtmlForWebview(panel.webview);
    };

    context.subscriptions.push(
        vscode.commands.registerCommand('extension.showFrontend', openPanel)
    );
}

export function deactivate() {}
