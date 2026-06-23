import * as vscode from 'vscode';
import { TestGenSidebarProvider } from './providers/sidebarProvider';

export function activate(context: vscode.ExtensionContext) {
    const sidebarProvider = new TestGenSidebarProvider(context.extensionUri);
    context.subscriptions.push(
        vscode.window.registerWebviewViewProvider('myFrontendWebview', sidebarProvider)
    );

    const openPanel = () => {
        const panel = vscode.window.createWebviewPanel(
            'testGenAi',
            'TestGen AI',
            vscode.ViewColumn.One,
            { enableScripts: true }
        );
        panel.webview.html = sidebarProvider.getHtmlForWebview(panel.webview);
    };

    context.subscriptions.push(
        vscode.commands.registerCommand('extension.showFrontend', openPanel)
    );
}

export function deactivate() {}
