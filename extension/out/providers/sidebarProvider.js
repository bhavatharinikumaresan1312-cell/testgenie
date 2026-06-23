"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.TestGenSidebarProvider = void 0;
const http = __importStar(require("http"));
const vscode = __importStar(require("vscode"));
class TestGenSidebarProvider {
    constructor(extensionUri) {
        this.extensionUri = extensionUri;
    }
    resolveWebviewView(webviewView) {
        this.view = webviewView;
        webviewView.webview.options = { enableScripts: true };
        webviewView.webview.html = this.getHtmlForWebview(webviewView.webview);
        webviewView.webview.onDidReceiveMessage(async (message) => {
            await this.handleMessage(webviewView.webview, message);
        });
    }
    getHtmlForWebview(webview) {
        const nonce = getNonce();
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta
        http-equiv="Content-Security-Policy"
        content="default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}';"
    />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>TestGen AI</title>
    <style>
        :root {
            color-scheme: light dark;
            --bg: var(--vscode-sideBar-background);
            --panel: color-mix(in srgb, var(--vscode-editor-background) 88%, transparent);
            --panel-alt: color-mix(in srgb, var(--vscode-sideBarSectionHeader-background) 65%, transparent);
            --border: var(--vscode-sideBar-border, var(--vscode-panel-border));
            --text: var(--vscode-foreground);
            --muted: var(--vscode-descriptionForeground);
            --accent: var(--vscode-textLink-foreground);
            --button: var(--vscode-button-background);
            --button-hover: var(--vscode-button-hoverBackground);
            --button-text: var(--vscode-button-foreground);
            --input-bg: var(--vscode-input-background);
            --input-border: var(--vscode-input-border);
            --input-text: var(--vscode-input-foreground);
            --user-bubble: color-mix(in srgb, var(--vscode-button-background) 18%, transparent);
            --assistant-bubble: color-mix(in srgb, var(--vscode-editor-background) 74%, transparent);
        }

        * {
            box-sizing: border-box;
        }

        body {
            margin: 0;
            background: radial-gradient(circle at top, color-mix(in srgb, var(--accent) 14%, var(--bg)) 0%, var(--bg) 48%);
            color: var(--text);
            font-family: var(--vscode-font-family);
            height: 100vh;
            overflow: hidden;
        }

        .shell {
            display: grid;
            grid-template-rows: auto auto 1fr auto;
            height: 100vh;
            gap: 12px;
            padding: 12px;
        }

        .hero,
        .composer,
        .messages {
            border: 1px solid var(--border);
            border-radius: 16px;
            background: var(--panel);
            backdrop-filter: blur(12px);
        }

        .hero {
            padding: 14px;
        }

        .eyebrow {
            margin: 0 0 6px;
            color: var(--accent);
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 0.08em;
            text-transform: uppercase;
        }

        h1 {
            margin: 0;
            font-size: 18px;
            line-height: 1.2;
        }

        .subtle {
            margin: 8px 0 0;
            color: var(--muted);
            font-size: 12px;
            line-height: 1.5;
        }

        .actions {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 8px;
        }

        .action {
            border: 1px solid var(--border);
            background: var(--panel-alt);
            color: var(--text);
            border-radius: 12px;
            padding: 10px 12px;
            font: inherit;
            text-align: left;
            cursor: pointer;
            transition: transform 120ms ease, background 120ms ease;
        }

        .action:hover {
            transform: translateY(-1px);
            background: color-mix(in srgb, var(--accent) 10%, var(--panel-alt));
        }

        .action strong {
            display: block;
            font-size: 12px;
            margin-bottom: 2px;
        }

        .action span {
            font-size: 11px;
            color: var(--muted);
        }

        .messages {
            padding: 12px;
            overflow-y: auto;
            display: flex;
            flex-direction: column;
            gap: 10px;
            min-height: 0;
        }

        .message {
            max-width: 100%;
            border-radius: 14px;
            padding: 10px 12px;
            line-height: 1.5;
            white-space: pre-wrap;
            word-break: break-word;
            border: 1px solid var(--border);
        }

        .message.assistant {
            background: var(--assistant-bubble);
        }

        .message.user {
            background: var(--user-bubble);
        }

        .meta {
            display: block;
            margin-bottom: 6px;
            color: var(--muted);
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 0.06em;
        }

        .composer {
            padding: 10px;
        }

        textarea {
            width: 100%;
            min-height: 84px;
            resize: vertical;
            border-radius: 12px;
            border: 1px solid var(--input-border);
            background: var(--input-bg);
            color: var(--input-text);
            padding: 10px 12px;
            font: inherit;
        }

        .row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            margin-top: 10px;
        }

        .hint {
            color: var(--muted);
            font-size: 11px;
            line-height: 1.4;
        }

        .send {
            border: none;
            border-radius: 999px;
            background: var(--button);
            color: var(--button-text);
            padding: 9px 16px;
            font: inherit;
            font-weight: 600;
            cursor: pointer;
        }

        .send:hover {
            background: var(--button-hover);
        }

        .typing {
            display: none;
            color: var(--muted);
            font-size: 12px;
            padding: 0 2px;
        }

        .typing.visible {
            display: block;
        }
    </style>
</head>
<body>
    <div class="shell">
        <section class="hero">
            <p class="eyebrow">TestGen AI</p>
            <h1>Code help inside VS Code</h1>
            <p class="subtle">Ask about the current file, explain a selection, or generate tests through your local backend when it is running.</p>
        </section>

        <section class="actions">
            <button class="action" data-action="explainSelection"><strong>Explain</strong><span>Use current selection</span></button>
            <button class="action" data-action="summarizeFile"><strong>Summarize</strong><span>Read active file</span></button>
            <button class="action" data-action="generateTests"><strong>Generate Tests</strong><span>Call local backend</span></button>
            <button class="action" data-action="fixCode"><strong>Suggest Fix</strong><span>Review selection issues</span></button>
        </section>

        <section class="messages" id="messages"></section>

        <section class="composer">
            <textarea id="prompt" placeholder="Ask something about the active file or selected code..."></textarea>
            <div class="row">
                <div>
                    <div class="typing" id="typing">Thinking…</div>
                    <div class="hint">Tip: select code in the editor first for better results.</div>
                </div>
                <button class="send" id="send">Send</button>
            </div>
        </section>
    </div>

    <script nonce="${nonce}">
        const vscode = acquireVsCodeApi();
        const messages = document.getElementById('messages');
        const prompt = document.getElementById('prompt');
        const send = document.getElementById('send');
        const typing = document.getElementById('typing');

        function addMessage(role, text) {
            const node = document.createElement('article');
            node.className = 'message ' + role;

            const meta = document.createElement('span');
            meta.className = 'meta';
            meta.textContent = role === 'assistant' ? 'Assistant' : 'You';

            const body = document.createElement('div');
            body.textContent = text;

            node.appendChild(meta);
            node.appendChild(body);
            messages.appendChild(node);
            messages.scrollTop = messages.scrollHeight;
        }

        function setTyping(value) {
            typing.classList.toggle('visible', value);
        }

        send.addEventListener('click', () => {
            const value = prompt.value.trim();
            if (!value) {
                return;
            }
            addMessage('user', value);
            setTyping(true);
            vscode.postMessage({ type: 'sendPrompt', prompt: value });
            prompt.value = '';
        });

        prompt.addEventListener('keydown', event => {
            if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                send.click();
            }
        });

        document.querySelectorAll('[data-action]').forEach(button => {
            button.addEventListener('click', () => {
                const action = button.getAttribute('data-action');
                if (!action) {
                    return;
                }
                addMessage('user', button.querySelector('strong')?.textContent || action);
                setTyping(true);
                vscode.postMessage({ type: action });
            });
        });

        window.addEventListener('message', event => {
            const message = event.data;
            if (message.type === 'assistantMessage') {
                setTyping(false);
                addMessage('assistant', message.text);
            }
        });

        addMessage('assistant', 'Ready in the sidebar. I can explain selected code, summarize the current file, suggest fixes, and generate tests if the local backend is running on http://127.0.0.1:8000.');
        vscode.postMessage({ type: 'ready' });
    </script>
</body>
</html>`;
    }
    async handleMessage(webview, message) {
        var _a;
        try {
            switch (message.type) {
                case 'ready':
                    this.postAssistantMessage(webview, this.describeEditorContext(await this.getEditorContext()));
                    return;
                case 'explainSelection':
                    this.postAssistantMessage(webview, await this.explainSelection());
                    return;
                case 'summarizeFile':
                    this.postAssistantMessage(webview, await this.summarizeFile());
                    return;
                case 'generateTests':
                    this.postAssistantMessage(webview, await this.generateTests());
                    return;
                case 'fixCode':
                    this.postAssistantMessage(webview, await this.suggestFixes());
                    return;
                case 'sendPrompt':
                    this.postAssistantMessage(webview, await this.respondToPrompt((_a = message.prompt) !== null && _a !== void 0 ? _a : ''));
                    return;
                default:
                    this.postAssistantMessage(webview, 'I did not recognize that action.');
            }
        }
        catch (error) {
            const detail = error instanceof Error ? error.message : String(error);
            this.postAssistantMessage(webview, `Something went wrong: ${detail}`);
        }
    }
    postAssistantMessage(webview, text) {
        void webview.postMessage({ type: 'assistantMessage', text });
    }
    async explainSelection() {
        const context = await this.getEditorContext();
        if (!context) {
            return 'Open a file first, then select some code and try Explain again.';
        }
        const snippet = context.selectionText || context.documentText.slice(0, 1200);
        const scope = context.selectionText ? 'selected code' : 'the start of the current file';
        return [
            `I looked at ${scope} in ${context.fileName}.`,
            '',
            `Language: ${context.languageId || 'unknown'}`,
            `Lines in focus: ${countLines(snippet)}`,
            '',
            'What it appears to do:',
            summarizeSnippet(snippet),
            '',
            'Next good step:',
            'If you want generated tests or a more specific explanation, keep a smaller selection highlighted and run the action again.',
        ].join('\n');
    }
    async summarizeFile() {
        var _a;
        const context = await this.getEditorContext();
        if (!context) {
            return 'Open a file first so I can summarize it.';
        }
        return [
            `File summary for ${context.fileName}`,
            '',
            `Language: ${context.languageId || 'unknown'}`,
            `Total lines: ${countLines(context.documentText)}`,
            '',
            summarizeSnippet(context.documentText.slice(0, 2200)),
            '',
            `Workspace: ${(_a = context.workspaceName) !== null && _a !== void 0 ? _a : 'single file mode'}`,
        ].join('\n');
    }
    async suggestFixes() {
        const context = await this.getEditorContext();
        if (!context) {
            return 'Open a file and select the area you want reviewed.';
        }
        const snippet = context.selectionText || context.documentText.slice(0, 1500);
        const notes = inspectForIssues(snippet, context.languageId);
        return [
            `Review notes for ${context.selectionText ? 'the current selection' : context.fileName}:`,
            '',
            ...notes.map((note, index) => `${index + 1}. ${note}`),
            '',
            'If you want, I can also generate tests for the same selection through the backend.',
        ].join('\n');
    }
    async generateTests() {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l;
        const context = await this.getEditorContext();
        if (!context) {
            return 'Open a code file first so I know what to send for test generation.';
        }
        const content = context.selectionText || context.documentText;
        if (!content.trim()) {
            return 'The active file is empty, so there is nothing to generate tests from yet.';
        }
        const language = mapLanguage(context.languageId);
        const payload = {
            type: 'code',
            content,
            language,
        };
        try {
            const result = await postJson('http://127.0.0.1:8000/api/generate-tests', payload);
            const testCases = (_a = result.testCases) !== null && _a !== void 0 ? _a : [];
            const summary = (_b = result.summary) !== null && _b !== void 0 ? _b : {};
            const preview = testCases
                .slice(0, 3)
                .map((item, index) => { var _a, _b; return `${index + 1}. ${(_a = item.name) !== null && _a !== void 0 ? _a : 'Untitled test'} (${(_b = item.category) !== null && _b !== void 0 ? _b : 'general'})`; })
                .join('\n');
            return [
                `Generated ${(_c = summary.total) !== null && _c !== void 0 ? _c : testCases.length} tests for ${context.selectionText ? 'the current selection' : context.fileName}.`,
                '',
                `Language: ${(_d = result.language) !== null && _d !== void 0 ? _d : language}`,
                `Framework: ${(_e = result.framework) !== null && _e !== void 0 ? _e : 'not provided'}`,
                `Breakdown: +${(_f = summary.positive) !== null && _f !== void 0 ? _f : 0} / -${(_g = summary.negative) !== null && _g !== void 0 ? _g : 0} / edge ${(_h = summary.edge) !== null && _h !== void 0 ? _h : 0} / boundary ${(_j = summary.boundary) !== null && _j !== void 0 ? _j : 0}`,
                '',
                ((_k = result.validation) === null || _k === void 0 ? void 0 : _k.had_errors)
                    ? `Validation note: ${(_l = result.validation.error) !== null && _l !== void 0 ? _l : 'input had issues'}${result.validation.fix ? ` | Suggested fix: ${result.validation.fix}` : ''}`
                    : 'Validation note: no blocking issues reported.',
                '',
                preview || 'No individual test names were returned.',
            ].join('\n');
        }
        catch (_m) {
            return [
                'I could not reach the local backend at http://127.0.0.1:8000.',
                '',
                'Start the backend first, then run Generate Tests again:',
                '1. Open a terminal in D:\\TestGenie\\backend',
                '2. Activate the virtual environment if you use one',
                '3. Run: python -m uvicorn main:app --reload --port 8000',
            ].join('\n');
        }
    }
    async respondToPrompt(prompt) {
        const trimmed = prompt.trim();
        if (!trimmed) {
            return 'Type a prompt and I will use the active editor context to answer.';
        }
        const lower = trimmed.toLowerCase();
        if (lower.includes('test')) {
            return this.generateTests();
        }
        if (lower.includes('fix') || lower.includes('bug') || lower.includes('error')) {
            return this.suggestFixes();
        }
        if (lower.includes('summary') || lower.includes('summarize')) {
            return this.summarizeFile();
        }
        if (lower.includes('explain')) {
            return this.explainSelection();
        }
        const context = await this.getEditorContext();
        if (!context) {
            return [
                `Prompt received: ${trimmed}`,
                '',
                'Open a file in the editor and I can answer with file-aware help.',
            ].join('\n');
        }
        return [
            `You asked: ${trimmed}`,
            '',
            `Current file: ${context.fileName}`,
            `Language: ${context.languageId || 'unknown'}`,
            '',
            'Best next actions:',
            '1. Select the code you care about and click Explain for a targeted breakdown.',
            '2. Click Generate Tests if you want backend-powered test cases.',
            '3. Click Suggest Fix if you want a quick review of likely issues.',
        ].join('\n');
    }
    async getEditorContext() {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            return undefined;
        }
        const document = editor.document;
        const selection = editor.selection;
        const selectionText = selection.isEmpty ? '' : document.getText(selection);
        const workspaceFolder = vscode.workspace.getWorkspaceFolder(document.uri);
        return {
            fileName: vscode.workspace.asRelativePath(document.uri, false),
            languageId: document.languageId,
            documentText: document.getText(),
            selectionText,
            workspaceName: workspaceFolder === null || workspaceFolder === void 0 ? void 0 : workspaceFolder.name,
        };
    }
    describeEditorContext(context) {
        if (!context) {
            return 'No active editor yet. Open a file and I will adapt to that code immediately.';
        }
        return [
            `Active file detected: ${context.fileName}`,
            `Language: ${context.languageId || 'unknown'}`,
            context.selectionText
                ? `Selection: ${countLines(context.selectionText)} line(s) ready for targeted help.`
                : 'Selection: none yet. I can use the full file if needed.',
        ].join('\n');
    }
}
exports.TestGenSidebarProvider = TestGenSidebarProvider;
function mapLanguage(languageId) {
    switch (languageId) {
        case 'javascript':
        case 'javascriptreact':
            return 'javascript';
        case 'typescript':
        case 'typescriptreact':
            return 'typescript';
        case 'python':
            return 'python';
        case 'java':
            return 'java';
        case 'json':
            return 'json';
        case 'html':
            return 'html';
        case 'css':
            return 'css';
        case 'csharp':
            return 'csharp';
        case 'cpp':
            return 'cpp';
        case 'go':
            return 'go';
        case 'php':
            return 'php';
        case 'ruby':
            return 'ruby';
        default:
            return 'auto';
    }
}
function summarizeSnippet(text) {
    var _a;
    const trimmed = text.trim();
    if (!trimmed) {
        return 'The file is empty.';
    }
    const lines = trimmed.split(/\r?\n/);
    const sample = lines.slice(0, 8).join('\n');
    const functionMatches = (_a = trimmed.match(/\b(function|def|class|interface|const|let|var)\b/g)) !== null && _a !== void 0 ? _a : [];
    return [
        `This file starts with ${lines.length} visible line(s) in the inspected section and appears to define about ${functionMatches.length} notable code structure(s).`,
        '',
        'Opening sample:',
        sample.length > 700 ? `${sample.slice(0, 700)}...` : sample,
    ].join('\n');
}
function inspectForIssues(text, languageId) {
    const issues = [];
    if (text.length > 1000) {
        issues.push('The selected block is fairly large. Narrowing the selection will usually produce sharper explanations and fixes.');
    }
    if (!text.includes('try') && /(await|fetch|axios|requests\.|http\.)/.test(text)) {
        issues.push('This code appears to make network or async calls without obvious error handling nearby.');
    }
    if ((languageId === 'javascript' || languageId === 'typescript' || languageId.endsWith('react')) && text.includes('any')) {
        issues.push('There may be opportunities to replace `any` with a narrower type for safer TypeScript behavior.');
    }
    if (languageId === 'python' && text.includes('print(')) {
        issues.push('If this is production code, consider structured logging instead of plain `print` statements.');
    }
    if (!/test|assert|expect/.test(text)) {
        issues.push('I do not see obvious tests or assertions in the selected code, so adding test coverage is a good next step.');
    }
    if (issues.length === 0) {
        issues.push('Nothing obviously risky stands out from a quick static pass, but targeted tests would still help validate behavior.');
    }
    return issues;
}
function countLines(text) {
    if (!text) {
        return 0;
    }
    return text.split(/\r?\n/).length;
}
function getNonce() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let nonce = '';
    for (let index = 0; index < 32; index += 1) {
        nonce += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return nonce;
}
function postJson(url, body) {
    return new Promise((resolve, reject) => {
        const payload = JSON.stringify(body);
        const request = http.request(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(payload),
            },
        }, response => {
            let data = '';
            response.setEncoding('utf8');
            response.on('data', chunk => {
                data += chunk;
            });
            response.on('end', () => {
                var _a;
                if (!response.statusCode || response.statusCode < 200 || response.statusCode >= 300) {
                    reject(new Error(`Request failed with status ${(_a = response.statusCode) !== null && _a !== void 0 ? _a : 'unknown'}`));
                    return;
                }
                try {
                    resolve(JSON.parse(data));
                }
                catch (error) {
                    reject(error);
                }
            });
        });
        request.on('error', reject);
        request.write(payload);
        request.end();
    });
}
//# sourceMappingURL=sidebarProvider.js.map