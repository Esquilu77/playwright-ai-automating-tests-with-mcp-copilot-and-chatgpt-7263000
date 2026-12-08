import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { APIRequestContext, expect, test as base } from "@playwright/test";

type User = {
  username: string;
  password: string;
};

export type BugInput = {
  title: string;
  severity: string;
  owner: string;
  description: string;
};

export type Bug = BugInput & {
  id: number;
  severity: "HIGH" | "MID" | "LOW";
  state: "OPEN" | "CLOSED";
};

const users = JSON.parse(
  readFileSync(new URL("../../users.json", import.meta.url), "utf8")
) as User[];

if (!users[0]) {
  throw new Error("users.json must contain a user for REST API login tests.");
}

export class RestApi {
  readonly validUser = users[0];
  private readonly createdBugIds = new Set<number>();

  constructor(readonly request: APIRequestContext) {}

  newBugInput(overrides: Partial<BugInput> = {}): BugInput {
    const token = randomUUID();
    return {
      title: `REST API test ${token}`,
      severity: "mid",
      owner: `api-test-${token}`,
      description: `Created by REST API test ${token}.`,
      ...overrides,
    };
  }

  async createBug(input: BugInput = this.newBugInput()): Promise<Bug> {
    const response = await this.request.post("/api/bugs", { data: input });
    expect(response.status()).toBe(201);
    const bug = (await response.json()) as Bug;
    this.createdBugIds.add(bug.id);
    return bug;
  }

  trackCreatedBug(id: number): void {
    this.createdBugIds.add(id);
  }

  async cleanup(): Promise<void> {
    for (const id of this.createdBugIds) {
      const response = await this.request.delete(`/api/bugs/${id}`);
      if (response.status() !== 204 && response.status() !== 404) {
        throw new Error(
          `Failed to clean up REST API test bug ${id}: ${response.status()}`
        );
      }
    }
  }
}

type Fixtures = {
  request: APIRequestContext;
  restApi: RestApi;
};

export const test = base.extend<Fixtures>({
  request: async ({ playwright }, use) => {
    const apiRequest = await playwright.request.newContext({
      baseURL: process.env.BUGGYBOARD_API_URL ?? "http://127.0.0.1:3000",
    });
    try {
      await use(apiRequest);
    } finally {
      await apiRequest.dispose();
    }
  },
  restApi: async ({ request }, use) => {
    const restApi = new RestApi(request);
    try {
      await use(restApi);
    } finally {
      await restApi.cleanup();
    }
  },
});

export { expect };
