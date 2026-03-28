import type { GenerateResponse, TestCase } from '../types'

const FILENAME: Record<string, string> = {
  py: 'test_generated.py',
  js: 'generated.test.js',
  ts: 'generated.test.ts',
  java: 'GeneratedTest.java',
  cpp: 'generated_test.cpp',
  cs: 'GeneratedTests.cs',
  go: 'generated_test.go',
  rb: 'generated_spec.rb',
  php: 'GeneratedTest.php',
  txt: 'test_cases.txt',
  json: 'test_cases.json',
  md: 'test_cases.md',
}

function stringifyValue(value: unknown): string {
  if (value == null) return '-'
  if (typeof value === 'string') return value
  try {
    return JSON.stringify(value)
  } catch {
    return String(value)
  }
}

function stringifyPretty(value: unknown): string {
  if (value == null) return '-'
  if (typeof value === 'string') return value
  try {
    return JSON.stringify(value, null, 2)
  } catch {
    return String(value)
  }
}

export function getDownloadFilename(ext: string): string {
  return FILENAME[ext] ?? `test_cases.${ext}`
}

export function formatTestCasePreview(result: GenerateResponse): string {
  const lines: string[] = [
    '='.repeat(60),
    'GENERATED TEST CASES',
    '='.repeat(60),
    `Language  : ${result.language}`,
    `Framework : ${result.framework}`,
    `Total     : ${result.summary.total} tests`,
    `Positive  : ${result.summary.positive}  |  Negative: ${result.summary.negative}  |  Edge: ${result.summary.edge}  |  Boundary: ${result.summary.boundary}`,
    '='.repeat(60),
    '',
  ]

  result.testCases.forEach((tc, index) => {
    lines.push(`TEST CASE ${index + 1}: ${tc.title || tc.name}`)
    lines.push('-'.repeat(50))
    lines.push(`ID       : ${tc.id}`)
    lines.push(`Type     : ${tc.category.toUpperCase()}`)
    lines.push(`Function : ${tc.name}`)
    lines.push(`Description: ${tc.description || tc.title || tc.name}`)
    lines.push(`Why        : ${tc.why || tc.expected_result || 'Covers an important product behavior.'}`)
    lines.push(`Input          : ${stringifyValue(tc.input)}`)
    lines.push(`Expected Output: ${stringifyValue(tc.expected_output)}`)
    if (tc.assertions?.length) {
      lines.push('Assertions:')
      tc.assertions.forEach((assertion) => lines.push(`  ✓ ${assertion}`))
    }
    if (tc.preconditions?.length) {
      lines.push('Preconditions:')
      tc.preconditions.forEach((precondition) => lines.push(`  - ${precondition}`))
    }
    if (tc.steps?.length) {
      lines.push('Steps:')
      tc.steps.forEach((step, stepIndex) => lines.push(`  ${stepIndex + 1}. ${step}`))
    }
    lines.push('')
  })

  lines.push('='.repeat(60))
  lines.push('EXECUTABLE TEST CODE')
  lines.push('='.repeat(60))
  lines.push(result.executableTests)

  return lines.join('\n')
}

function toMarkdown(result: GenerateResponse): string {
  const lines: string[] = [
    '# Generated Test Cases',
    '',
    `**Language:** ${result.language} | **Framework:** ${result.framework} | **Total:** ${result.summary.total} tests`,
    '',
    '| Type | Count |',
    '|------|-------|',
    `| Positive | ${result.summary.positive} |`,
    `| Negative | ${result.summary.negative} |`,
    `| Edge | ${result.summary.edge} |`,
    `| Boundary | ${result.summary.boundary} |`,
    '',
    '---',
    '',
  ]

  result.testCases.forEach((tc, index) => {
    lines.push(`## TC ${index + 1}: ${tc.title || tc.name}`)
    lines.push('')
    lines.push(`- **Type:** ${tc.category.toUpperCase()}`)
    lines.push(`- **Function:** \`${tc.name}\``)
    lines.push(`- **Description:** ${tc.description || tc.title || tc.name}`)
    lines.push(`- **Why:** ${tc.why || tc.expected_result || 'Covers an important product behavior.'}`)
    lines.push(`- **Input:** \`${stringifyValue(tc.input)}\``)
    lines.push(`- **Expected Output:** \`${stringifyValue(tc.expected_output)}\``)
    if (tc.assertions?.length) {
      lines.push('')
      lines.push('**Assertions:**')
      tc.assertions.forEach((assertion) => lines.push(`- ${assertion}`))
    }
    lines.push('')
    lines.push('---')
    lines.push('')
  })

  lines.push('## Executable Code')
  lines.push('')
  lines.push(`\`\`\`${result.language}`)
  lines.push(result.executableTests)
  lines.push('```')
  return lines.join('\n')
}

function toPython(tcs: TestCase[], executableTests: string): string {
  if (executableTests?.trim()) return executableTests
  const lines = ['import pytest', '']
  tcs.forEach((tc) => {
    lines.push(`def ${tc.name}():`)
    lines.push(`    """${tc.description || tc.title || tc.name}"""`)
    if (tc.assertions?.length) tc.assertions.forEach((assertion) => lines.push(`    # ${assertion}`))
    lines.push('    pass  # TODO: implement')
    lines.push('')
  })
  return lines.join('\n')
}

function toJavaScript(tcs: TestCase[], executableTests: string, ts = false): string {
  if (executableTests?.trim() && !executableTests.includes('import pytest') && !executableTests.includes('public class')) {
    return executableTests
  }
  const ann = ts ? ': void' : ''
  const lines = [`describe('Generated Tests', () => {`]
  tcs.forEach((tc) => {
    lines.push(`  test('${tc.title || tc.name}', ()${ann} => {`)
    lines.push(`    // ${tc.description || tc.title || tc.name}`)
    if (tc.assertions?.length) tc.assertions.forEach((assertion) => lines.push(`    // Assert: ${assertion}`))
    lines.push('    expect(true).toBe(true) // TODO: implement')
    lines.push('  })')
    lines.push('')
  })
  lines.push('})')
  return lines.join('\n')
}

function toJava(tcs: TestCase[], executableTests: string): string {
  if (executableTests?.trim() && executableTests.includes('public class')) return executableTests
  const lines = [
    'import org.junit.jupiter.api.*;',
    'import static org.junit.jupiter.api.Assertions.*;',
    '',
    'class GeneratedTest {',
    '',
  ]
  tcs.forEach((tc) => {
    const methodName = tc.name.replace(/_([a-z])/g, (_, char: string) => char.toUpperCase())
    lines.push('    @Test')
    lines.push(`    void ${methodName}() {`)
    lines.push(`        // ${tc.description || tc.title || tc.name}`)
    if (tc.assertions?.length) tc.assertions.forEach((assertion) => lines.push(`        // ${assertion}`))
    lines.push('        assertTrue(true); // TODO: implement')
    lines.push('    }')
    lines.push('')
  })
  lines.push('}')
  return lines.join('\n')
}

function toCpp(tcs: TestCase[], executableTests: string): string {
  if (executableTests?.trim() && executableTests.includes('#include')) return executableTests
  const lines = ['#include <gtest/gtest.h>', '']
  tcs.forEach((tc) => {
    const name = tc.name.replace(/[^a-zA-Z0-9]/g, '_')
    lines.push(`TEST(GeneratedTest, ${name}) {`)
    lines.push(`    // ${tc.description || tc.title || tc.name}`)
    if (tc.assertions?.length) tc.assertions.forEach((assertion) => lines.push(`    // ${assertion}`))
    lines.push('    EXPECT_TRUE(true); // TODO: implement')
    lines.push('}')
    lines.push('')
  })
  return lines.join('\n')
}

function toCSharp(tcs: TestCase[], executableTests: string): string {
  if (executableTests?.trim() && executableTests.includes('using NUnit')) return executableTests
  const lines = ['using NUnit.Framework;', '', '[TestFixture]', 'public class GeneratedTests {', '']
  tcs.forEach((tc) => {
    const name = tc.name.split('_').map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join('')
    lines.push('    [Test]')
    lines.push(`    public void ${name}() {`)
    lines.push(`        // ${tc.description || tc.title || tc.name}`)
    if (tc.assertions?.length) tc.assertions.forEach((assertion) => lines.push(`        // ${assertion}`))
    lines.push('        Assert.Pass(); // TODO: implement')
    lines.push('    }')
    lines.push('')
  })
  lines.push('}')
  return lines.join('\n')
}

function toGo(tcs: TestCase[], executableTests: string): string {
  if (executableTests?.trim() && executableTests.includes('package')) return executableTests
  const lines = ['package main', '', 'import "testing"', '']
  tcs.forEach((tc) => {
    const name = 'Test' + tc.name.split('_').map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join('')
    lines.push(`func ${name}(t *testing.T) {`)
    lines.push(`    // ${tc.description || tc.title || tc.name}`)
    if (tc.assertions?.length) tc.assertions.forEach((assertion) => lines.push(`    // ${assertion}`))
    lines.push('    t.Log("TODO: implement")')
    lines.push('}')
    lines.push('')
  })
  return lines.join('\n')
}

function toRuby(tcs: TestCase[], executableTests: string): string {
  if (executableTests?.trim() && executableTests.includes('RSpec')) return executableTests
  const lines = ["RSpec.describe 'GeneratedTests' do", '']
  tcs.forEach((tc) => {
    lines.push(`  it '${tc.title || tc.name}' do`)
    lines.push(`    # ${tc.description || tc.title || tc.name}`)
    if (tc.assertions?.length) tc.assertions.forEach((assertion) => lines.push(`    # ${assertion}`))
    lines.push('    expect(true).to be true # TODO: implement')
    lines.push('  end')
    lines.push('')
  })
  lines.push('end')
  return lines.join('\n')
}

function toPhp(tcs: TestCase[], executableTests: string): string {
  if (executableTests?.trim() && executableTests.includes('<?php')) return executableTests
  const lines = ['<?php', 'use PHPUnit\\Framework\\TestCase;', '', 'class GeneratedTest extends TestCase {', '']
  tcs.forEach((tc) => {
    const name = 'test' + tc.name.split('_').map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join('')
    lines.push(`    public function ${name}(): void {`)
    lines.push(`        // ${tc.description || tc.title || tc.name}`)
    if (tc.assertions?.length) tc.assertions.forEach((assertion) => lines.push(`        // ${assertion}`))
    lines.push('        $this->assertTrue(true); // TODO: implement')
    lines.push('    }')
    lines.push('')
  })
  lines.push('}')
  return lines.join('\n')
}

export function generateContent(result: GenerateResponse, ext: string): string {
  const { testCases, executableTests } = result

  switch (ext) {
    case 'py':
      return toPython(testCases, executableTests)
    case 'js':
      return toJavaScript(testCases, executableTests, false)
    case 'ts':
      return toJavaScript(testCases, executableTests, true)
    case 'java':
      return toJava(testCases, executableTests)
    case 'cpp':
      return toCpp(testCases, executableTests)
    case 'cs':
      return toCSharp(testCases, executableTests)
    case 'go':
      return toGo(testCases, executableTests)
    case 'rb':
      return toRuby(testCases, executableTests)
    case 'php':
      return toPhp(testCases, executableTests)
    case 'txt':
      return formatTestCasePreview(result)
    case 'md':
      return toMarkdown(result)
    case 'json':
      return JSON.stringify({
        metadata: {
          language: result.language,
          framework: result.framework,
          total: result.summary.total,
          generated_at: new Date().toISOString(),
        },
        summary: result.summary,
        testCases: result.testCases.map((testCase) => ({
          ...testCase,
          input: stringifyPretty(testCase.input),
          expected_output: stringifyPretty(testCase.expected_output),
        })),
      }, null, 2)
    default:
      return executableTests
  }
}
