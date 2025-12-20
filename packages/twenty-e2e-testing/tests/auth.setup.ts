import { test as setup, expect } from '@playwright/test';
import path from 'path';

const STORAGE_STATE_PATH = path.resolve(__dirname, '..', '.auth', 'user.json');

/**
 * API-based authentication setup for Playwright tests.
 *
 * This approach is more reliable than UI-based login because:
 * 1. No brittle selectors or timing issues
 * 2. Much faster execution
 * 3. Deterministic token generation
 *
 * The tokens are stored as cookies that Twenty expects.
 */
setup('authenticate via API', async ({ request, browser }) => {
  const email = process.env.DEFAULT_LOGIN ?? 'tim@apple.dev';
  const password = process.env.DEFAULT_PASSWORD ?? 'tim@apple.dev';
  const backendUrl = process.env.BACKEND_BASE_URL ?? 'http://localhost:3000';
  const frontendUrl = process.env.FRONTEND_BASE_URL ?? 'http://localhost:3001';

  // Step 1: Call the GraphQL signIn mutation
  const signInResponse = await request.post(`${backendUrl}/graphql`, {
    data: {
      query: `
        mutation SignIn($email: String!, $password: String!) {
          signIn(email: $email, password: $password) {
            tokens {
              accessOrWorkspaceAgnosticToken {
                token
                expiresAt
              }
              refreshToken {
                token
                expiresAt
              }
            }
            availableWorkspaces {
              availableWorkspacesForSignIn {
                id
                displayName
                loginToken
              }
            }
          }
        }
      `,
      variables: { email, password },
    },
    headers: {
      'Content-Type': 'application/json',
    },
  });

  expect(signInResponse.ok()).toBe(true);

  const responseBody = await signInResponse.json();

  // Check for GraphQL errors
  if (responseBody.errors) {
    console.error(
      'GraphQL errors:',
      JSON.stringify(responseBody.errors, null, 2),
    );
    throw new Error(
      `Authentication failed: ${responseBody.errors[0]?.message}`,
    );
  }

  const { tokens, availableWorkspaces } = responseBody.data.signIn;

  expect(tokens).toBeDefined();
  expect(tokens.accessOrWorkspaceAgnosticToken).toBeDefined();
  expect(tokens.refreshToken).toBeDefined();

  const workspacesForSignIn =
    availableWorkspaces?.availableWorkspacesForSignIn ?? [];
  console.log(`Authenticated as ${email}`);
  console.log(`Available workspaces: ${workspacesForSignIn.length}`);

  // Step 2: If we have workspaces with loginToken, exchange for workspace-specific token
  let finalTokenPair = {
    accessOrWorkspaceAgnosticToken: tokens.accessOrWorkspaceAgnosticToken,
    refreshToken: tokens.refreshToken,
  };

  // If there's a workspace with a loginToken, get workspace-specific auth
  const workspaceWithToken = workspacesForSignIn.find(
    (ws: { loginToken: string }) => ws.loginToken,
  );

  if (workspaceWithToken) {
    console.log(
      `Exchanging login token for workspace: ${workspaceWithToken.displayName}`,
    );

    const tokenExchangeResponse = await request.post(`${backendUrl}/graphql`, {
      data: {
        query: `
          mutation GetAuthTokensFromLoginToken($loginToken: String!, $origin: String!) {
            getAuthTokensFromLoginToken(loginToken: $loginToken, origin: $origin) {
              tokens {
                accessToken {
                  token
                  expiresAt
                }
                refreshToken {
                  token
                  expiresAt
                }
              }
            }
          }
        `,
        variables: {
          loginToken: workspaceWithToken.loginToken,
          origin: frontendUrl,
        },
      },
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (tokenExchangeResponse.ok()) {
      const exchangeBody = await tokenExchangeResponse.json();
      if (
        !exchangeBody.errors &&
        exchangeBody.data?.getAuthTokensFromLoginToken?.tokens
      ) {
        const workspaceTokens =
          exchangeBody.data.getAuthTokensFromLoginToken.tokens;
        finalTokenPair = {
          accessOrWorkspaceAgnosticToken: workspaceTokens.accessToken,
          refreshToken: workspaceTokens.refreshToken,
        };
        console.log(
          `Got workspace-specific tokens for: ${workspaceWithToken.displayName}`,
        );
      }
    }
  }

  // Step 3: Create a browser context and inject the auth cookie
  const context = await browser.newContext({
    baseURL: frontendUrl,
  });

  // Set the tokenPair cookie that Twenty expects
  const tokenPairValue = JSON.stringify(finalTokenPair);

  await context.addCookies([
    {
      name: 'tokenPair',
      value: encodeURIComponent(tokenPairValue),
      domain: 'localhost',
      path: '/',
      httpOnly: false,
      secure: false,
      sameSite: 'Lax',
    },
  ]);

  // Step 4: Navigate to verify auth works
  const page = await context.newPage();
  await page.goto('/objects/companies');

  // Wait for a definitive post-login element
  // This proves authentication actually works
  await expect(
    page.getByTestId('top-bar-title').getByText('Companies'),
  ).toBeVisible({ timeout: 10000 });

  // Verify we're not on the login page
  expect(page.url()).not.toContain('/welcome');

  console.log('Authentication verified - saving state');

  // Step 5: Save the authenticated state
  await context.storageState({ path: STORAGE_STATE_PATH });

  await context.close();
});
