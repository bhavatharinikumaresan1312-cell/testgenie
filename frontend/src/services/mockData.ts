import type { GenerateResponse, Language } from '../types'

export function MOCK_RESPONSE(language: Language = 'python'): GenerateResponse {
  const testCases = [
    {
      id: 'tc_001', name: 'test_valid_input', category: 'positive' as const,
      description: 'Verify the function returns correct output for valid inputs.',
      why: 'Verifies the happy path — confirms the function works correctly with valid inputs.',
      input: { name: 'John Doe', email: 'john@example.com' },
      expected_output: { status: 201, body: { id: 1, name: 'John Doe' } },
      assertions: ['Status code is 201', 'Response body contains id', 'Response name matches input'],
    },
    {
      id: 'tc_002', name: 'test_missing_required_field', category: 'negative' as const,
      description: 'Verify error is returned when required field is missing.',
      why: 'Verifies that missing required fields are caught and reported to the caller.',
      input: { name: 'John Doe' },
      expected_output: { status: 422 },
      assertions: ['Status code is 422', 'Error message mentions missing email field'],
    },
    {
      id: 'tc_003', name: 'test_invalid_email_format', category: 'negative' as const,
      description: 'Verify validation error for malformed email address.',
      why: 'Ensures invalid input is rejected with a clear error response before processing.',
      input: { name: 'John', email: 'not-an-email' },
      expected_output: { status: 422 },
      assertions: ['Status code is 422', 'Error references email validation'],
    },
    {
      id: 'tc_004', name: 'test_empty_body', category: 'edge' as const,
      description: 'Verify behavior when request body is completely empty.',
      why: 'Tests boundary behavior where the system is most likely to have unexpected results.',
      input: {},
      expected_output: { status: 422 },
      assertions: ['Status code is 422', 'Response contains validation errors for all required fields'],
    },
    {
      id: 'tc_005', name: 'test_boundary_name_max_length', category: 'boundary' as const,
      description: 'Verify behavior when name field is at maximum allowed length.',
      why: 'Validates behavior at the exact limits of acceptable input ranges to prevent overflow.',
      input: { name: 'A'.repeat(255), email: 'test@example.com' },
      expected_output: { status: 201 },
      assertions: ['Status code is 201 or 400 depending on max length constraint'],
    },
    {
      id: 'tc_006', name: 'test_sql_injection_attempt', category: 'edge' as const,
      description: 'Verify input sanitization against SQL injection.',
      why: 'Guards against common security vulnerabilities in user-supplied input.',
      input: { name: "'; DROP TABLE users; --", email: 'test@example.com' },
      expected_output: { status: 400 },
      assertions: ['Request is rejected or sanitized', 'No database error exposed'],
    },
  ]

  const pyCode = `import pytest
import requests

BASE_URL = "https://api.example.com"

@pytest.fixture
def base_url():
    return BASE_URL

def test_valid_input(base_url):
    response = requests.post(f"{base_url}/users", json={"name": "John Doe", "email": "john@example.com"})
    assert response.status_code == 201
    data = response.json()
    assert "id" in data
    assert data["name"] == "John Doe"

def test_missing_required_field(base_url):
    response = requests.post(f"{base_url}/users", json={"name": "John Doe"})
    assert response.status_code == 422
    assert "email" in response.json().get("detail", "")

def test_invalid_email_format(base_url):
    response = requests.post(f"{base_url}/users", json={"name": "John", "email": "not-an-email"})
    assert response.status_code == 422

def test_empty_body(base_url):
    response = requests.post(f"{base_url}/users", json={})
    assert response.status_code == 422

def test_boundary_name_max_length(base_url):
    response = requests.post(f"{base_url}/users", json={"name": "A" * 255, "email": "test@example.com"})
    assert response.status_code in [201, 400]

def test_sql_injection_attempt(base_url):
    response = requests.post(f"{base_url}/users", json={"name": "'; DROP TABLE users; --", "email": "test@example.com"})
    assert response.status_code in [400, 422]
`

  const javaCode = `import org.junit.jupiter.api.*;
import io.restassured.RestAssured;
import static io.restassured.RestAssured.*;
import static org.hamcrest.Matchers.*;

@TestInstance(TestInstance.Lifecycle.PER_CLASS)
class UserApiTest {
    @BeforeAll void setup() { RestAssured.baseURI = "https://api.example.com"; }

    @Test void testValidInput() {
        given().contentType("application/json")
               .body("{\\"name\\":\\"John Doe\\",\\"email\\":\\"john@example.com\\"}")
        .when().post("/users")
        .then().statusCode(201).body("id", notNullValue());
    }

    @Test void testMissingEmail() {
        given().contentType("application/json").body("{\\"name\\":\\"John\\"}")
        .when().post("/users").then().statusCode(422);
    }

    @Test void testInvalidEmail() {
        given().contentType("application/json")
               .body("{\\"name\\":\\"John\\",\\"email\\":\\"not-an-email\\"}")
        .when().post("/users").then().statusCode(422);
    }
}`

  const jsCode = `import axios from 'axios';

const BASE_URL = 'https://api.example.com';

describe('POST /users', () => {
  test('valid input returns 201', async () => {
    const res = await axios.post(\`\${BASE_URL}/users\`, { name: 'John Doe', email: 'john@example.com' });
    expect(res.status).toBe(201);
    expect(res.data).toHaveProperty('id');
  });

  test('missing email returns 422', async () => {
    await expect(axios.post(\`\${BASE_URL}/users\`, { name: 'John' }))
      .rejects.toMatchObject({ response: { status: 422 } });
  });

  test('invalid email returns 422', async () => {
    await expect(axios.post(\`\${BASE_URL}/users\`, { name: 'John', email: 'bad' }))
      .rejects.toMatchObject({ response: { status: 422 } });
  });

  test('empty body returns 422', async () => {
    await expect(axios.post(\`\${BASE_URL}/users\`, {}))
      .rejects.toMatchObject({ response: { status: 422 } });
  });
});`

  const codeMap: Partial<Record<Language, string>> = { python: pyCode, java: javaCode, js: jsCode }

  return {
    testCases,
    executableTests: codeMap[language] || codeMap.python || '',
    language,
    framework: language === 'java' ? 'JUnit' : language === 'js' ? 'Jest' : 'pytest',
    summary: { total: 6, positive: 1, negative: 2, edge: 2, boundary: 1 },
  }
}
