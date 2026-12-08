import { expect, test } from "./fixtures/rest-api-fixture";
import { randomUUID } from "node:crypto";

test.describe("BuggyBoard REST API", () => {
  test.describe("GET /api/health", () => {
    test("reports a healthy API and connected database", async ({
      restApi,
    }) => {
      const response = await restApi.request.get("/api/health");

      expect(response.status()).toBe(200);
      expect(await response.json()).toEqual({
        ok: true,
        message: "BuggyBoard API is running",
        database: "connected",
      });
    });
  });

  test.describe("POST /api/login", () => {
    test("accepts valid credentials, trims the username, and omits the password", async ({
      restApi,
    }) => {
      const response = await restApi.request.post("/api/login", {
        data: {
          username: `  ${restApi.validUser.username}  `,
          password: restApi.validUser.password,
        },
      });
      const body = await response.json();

      expect(response.status()).toBe(200);
      expect(body).toEqual({ username: restApi.validUser.username });
      expect(body).not.toHaveProperty("password");
    });

    test("returns the same error for an unknown username and a wrong password", async ({
      restApi,
    }) => {
      const unknownUser = await restApi.request.post("/api/login", {
        data: { username: `unknown-${randomUUID()}`, password: "nonblank" },
      });
      const wrongPassword = await restApi.request.post("/api/login", {
        data: {
          username: restApi.validUser.username,
          password: "incorrect-password",
        },
      });
      const expected = {
        error: "invalid_credentials",
        message: "Invalid username or password.",
      };

      expect(unknownUser.status()).toBe(401);
      expect(wrongPassword.status()).toBe(401);
      expect(await unknownUser.json()).toEqual(expected);
      expect(await wrongPassword.json()).toEqual(expected);
    });

    test("rejects missing and blank credentials", async ({ restApi }) => {
      const cases = [
        {
          data: {},
          expected: {
            error: "missing_credentials",
            message: "Please enter your username and password.",
          },
        },
        {
          data: { username: "   ", password: "nonblank" },
          expected: {
            error: "blank_username",
            message: "Username cannot be blank.",
          },
        },
        {
          data: { username: restApi.validUser.username, password: "" },
          expected: {
            error: "blank_password",
            message: "Password cannot be blank.",
          },
        },
      ];

      for (const { data, expected } of cases) {
        const response = await restApi.request.post("/api/login", { data });
        expect(response.status()).toBe(400);
        expect(await response.json()).toEqual(expected);
      }
    });

    test("rejects non-string credential fields with a client error", async ({
      restApi,
    }) => {
      for (const data of [
        { username: 42, password: "value" },
        { username: restApi.validUser.username, password: false },
      ]) {
        const response = await restApi.request.post("/api/login", { data });
        expect(response.status()).toBe(400);
        expect((await response.text()).toLowerCase()).not.toContain("stack");
      }
    });

    test("rejects null, array, and primitive request bodies", async ({
      restApi,
    }) => {
      for (const data of [null, [], 7]) {
        const response = await restApi.request.post("/api/login", { data });
        expect(response.status()).toBe(400);
        const body = (await response.text()).toLowerCase();
        expect(body).not.toContain("syntaxerror");
        expect(body).not.toContain("stack");
      }
    });

    test("rejects malformed JSON", async ({ restApi }) => {
      const response = await restApi.request.post("/api/login", {
        data: "{",
        headers: { "Content-Type": "application/json" },
      });

      expect(response.status()).toBe(400);
    });
  });

  test.describe("GET /api/bugs", () => {
    test("returns each owned bug in ascending ID order with all fields", async ({
      restApi,
    }) => {
      const created = await Promise.all([
        restApi.createBug(),
        restApi.createBug(),
        restApi.createBug(),
      ]);
      const response = await restApi.request.get("/api/bugs");
      const bugs = (await response.json()) as Array<
        Record<string, unknown> & { id: number }
      >;
      const owned = bugs.filter((bug) =>
        created.some((item) => item.id === bug.id)
      );

      expect(response.status()).toBe(200);
      expect(owned).toEqual([...created].sort((a, b) => a.id - b.id));
      expect(owned).toHaveLength(created.length);
      for (const bug of owned) {
        expect(bug).toEqual(
          expect.objectContaining({
            id: expect.any(Number),
            title: expect.any(String),
            severity: expect.stringMatching(/^(HIGH|MID|LOW)$/),
            owner: expect.any(String),
            description: expect.any(String),
            state: expect.stringMatching(/^(OPEN|CLOSED)$/),
          })
        );
      }
    });

    test("does not filter the collection for an unknown query parameter", async ({
      restApi,
    }) => {
      const created = await restApi.createBug();
      const plain = await restApi.request.get("/api/bugs");
      const queried = await restApi.request.get("/api/bugs?unrecognized=value");
      const owned = (bugs: Array<{ id: number }>) =>
        bugs.filter((bug) => bug.id === created.id);

      expect(plain.status()).toBe(200);
      expect(queried.status()).toBe(200);
      expect(owned(await plain.json())).toEqual(owned(await queried.json()));
    });

    test("rejects malformed JSON on a body-less request without changing owned data", async ({
      restApi,
    }) => {
      const created = await restApi.createBug();
      const response = await restApi.request.fetch("/api/bugs", {
        method: "GET",
        data: "{",
        headers: { "Content-Type": "application/json" },
      });
      const persisted = await restApi.request.get(`/api/bugs/${created.id}`);

      expect(response.status()).toBe(400);
      expect(persisted.status()).toBe(200);
      expect(await persisted.json()).toEqual(created);
    });
  });

  test.describe("GET /api/bugs/:id", () => {
    test("returns an existing bug with its complete representation", async ({
      restApi,
    }) => {
      const created = await restApi.createBug();
      const response = await restApi.request.get(`/api/bugs/${created.id}`);

      expect(response.status()).toBe(200);
      expect(await response.json()).toEqual(created);
    });

    test("returns not found for zero, negative, and unused numeric IDs", async ({
      restApi,
    }) => {
      for (const id of [0, -1, 2_147_483_647]) {
        const response = await restApi.request.get(`/api/bugs/${id}`);
        expect(response.status()).toBe(404);
        expect(await response.json()).toEqual({
          error: "not_found",
          message: "Bug not found.",
        });
      }
    });

    test("rejects nonnumeric, numeric-prefix, and decimal-suffix IDs", async ({
      restApi,
    }) => {
      const created = await restApi.createBug();

      for (const id of ["abc", `${created.id}suffix`, `${created.id}.5`]) {
        const response = await restApi.request.get(`/api/bugs/${id}`);
        expect(response.status()).toBe(400);
        expect(await response.json()).toEqual({
          error: "invalid_id",
          message: "Bug ID must be a number.",
        });
      }
    });
  });

  test.describe("PUT /api/bugs/:id", () => {
    test("replaces all fields, normalizes values, trims text, and persists the update", async ({
      restApi,
    }) => {
      const created = await restApi.createBug();
      const replacement = {
        title: "  Updated REST API bug  ",
        severity: " low ",
        owner: "  Updated owner  ",
        description: "  Updated description  ",
        state: " closed ",
      };
      const response = await restApi.request.put(`/api/bugs/${created.id}`, {
        data: replacement,
      });
      const updated = {
        id: created.id,
        title: "Updated REST API bug",
        severity: "LOW",
        owner: "Updated owner",
        description: "Updated description",
        state: "CLOSED",
      };
      const persisted = await restApi.request.get(`/api/bugs/${created.id}`);

      expect(response.status()).toBe(200);
      expect(await response.json()).toEqual(updated);
      expect(persisted.status()).toBe(200);
      expect(await persisted.json()).toEqual(updated);
    });

    test("rejects invalid IDs and returns not found before validating an unknown bug body", async ({
      restApi,
    }) => {
      const invalidId = await restApi.request.put("/api/bugs/abc", {
        data: {},
      });
      const unknownId = await restApi.request.put("/api/bugs/2147483647", {
        data: {},
      });

      expect(invalidId.status()).toBe(400);
      expect(await invalidId.json()).toEqual({
        error: "invalid_id",
        message: "Bug ID must be a number.",
      });
      expect(unknownId.status()).toBe(404);
      expect(await unknownId.json()).toEqual({
        error: "not_found",
        message: "Bug not found.",
      });
    });

    test("rejects each missing or blank required field without changing the bug", async ({
      restApi,
    }) => {
      const created = await restApi.createBug();
      const valid = restApi.newBugInput();
      const invalidCases = [
        { body: { ...valid, title: "" }, error: "blank_title" },
        { body: { ...valid, title: "   " }, error: "blank_title" },
        { body: { ...valid, severity: "" }, error: "blank_severity" },
        { body: { ...valid, severity: "   " }, error: "blank_severity" },
        { body: { ...valid, owner: "" }, error: "blank_owner" },
        { body: { ...valid, owner: "   " }, error: "blank_owner" },
        { body: { ...valid, description: "" }, error: "blank_description" },
        { body: { ...valid, description: "   " }, error: "blank_description" },
        { body: { ...valid }, error: "invalid_state" },
        { body: { ...valid, state: "" }, error: "invalid_state" },
        { body: { ...valid, state: "   " }, error: "invalid_state" },
        {
          body: {
            severity: valid.severity,
            owner: valid.owner,
            description: valid.description,
            state: "OPEN",
          },
          error: "blank_title",
        },
        {
          body: {
            title: valid.title,
            owner: valid.owner,
            description: valid.description,
            state: "OPEN",
          },
          error: "blank_severity",
        },
        {
          body: {
            title: valid.title,
            severity: valid.severity,
            description: valid.description,
            state: "OPEN",
          },
          error: "blank_owner",
        },
        {
          body: {
            title: valid.title,
            severity: valid.severity,
            owner: valid.owner,
            state: "OPEN",
          },
          error: "blank_description",
        },
        {
          body: { ...valid, severity: "critical", state: "OPEN" },
          error: "blank_severity",
        },
        { body: { ...valid, state: "pending" }, error: "invalid_state" },
      ];

      for (const { body, error } of invalidCases) {
        const response = await restApi.request.put(`/api/bugs/${created.id}`, {
          data: body,
        });
        expect(response.status()).toBe(400);
        expect((await response.json()).error).toBe(error);
        const persisted = await restApi.request.get(`/api/bugs/${created.id}`);
        expect(await persisted.json()).toEqual(created);
      }
    });

    test("rejects non-string fields and malformed JSON without updating the bug", async ({
      restApi,
    }) => {
      const created = await restApi.createBug();
      const valid = { ...restApi.newBugInput(), state: "OPEN" };

      for (const field of [
        "title",
        "severity",
        "owner",
        "description",
        "state",
      ] as const) {
        const response = await restApi.request.put(`/api/bugs/${created.id}`, {
          data: { ...valid, [field]: 7 },
        });
        expect(response.status()).toBe(400);
      }

      const malformed = await restApi.request.put(`/api/bugs/${created.id}`, {
        data: "{",
        headers: { "Content-Type": "application/json" },
      });
      expect(malformed.status()).toBe(400);
      const persisted = await restApi.request.get(`/api/bugs/${created.id}`);
      expect(await persisted.json()).toEqual(created);
    });

    test("does not update a different bug through a numeric-prefix or decimal ID", async ({
      restApi,
    }) => {
      const created = await restApi.createBug();
      const replacement = { ...restApi.newBugInput(), state: "CLOSED" };

      for (const id of [`${created.id}suffix`, `${created.id}.5`]) {
        const response = await restApi.request.put(`/api/bugs/${id}`, {
          data: replacement,
        });
        expect(response.status()).toBe(400);
      }

      const persisted = await restApi.request.get(`/api/bugs/${created.id}`);
      expect(await persisted.json()).toEqual(created);
    });
  });

  test.describe("DELETE /api/bugs/:id", () => {
    test("deletes an owned bug, returns no content, and rejects repeated deletion", async ({
      restApi,
    }) => {
      const created = await restApi.createBug();
      const deleted = await restApi.request.delete(`/api/bugs/${created.id}`);
      const repeated = await restApi.request.delete(`/api/bugs/${created.id}`);
      const fetched = await restApi.request.get(`/api/bugs/${created.id}`);

      expect(deleted.status()).toBe(204);
      expect(await deleted.text()).toBe("");
      expect(repeated.status()).toBe(404);
      expect(fetched.status()).toBe(404);
    });

    test("returns not found for an unused numeric ID and rejects a nonnumeric ID", async ({
      restApi,
    }) => {
      const missing = await restApi.request.delete("/api/bugs/2147483647");
      const invalid = await restApi.request.delete("/api/bugs/abc");

      expect(missing.status()).toBe(404);
      expect(await missing.json()).toEqual({
        error: "not_found",
        message: "Bug not found.",
      });
      expect(invalid.status()).toBe(400);
      expect(await invalid.json()).toEqual({
        error: "invalid_id",
        message: "Bug ID must be a number.",
      });
    });

    test("does not delete a bug through a numeric-prefix or decimal ID", async ({
      restApi,
    }) => {
      const created = await restApi.createBug();

      for (const id of [`${created.id}suffix`, `${created.id}.5`]) {
        const response = await restApi.request.delete(`/api/bugs/${id}`);
        expect(response.status()).toBe(400);
      }

      const persisted = await restApi.request.get(`/api/bugs/${created.id}`);
      expect(persisted.status()).toBe(200);
      expect(await persisted.json()).toEqual(created);
    });
  });

  test.describe("POST /api/bugs", () => {
    test("creates a bug with generated ID, normalized severity, and default OPEN state", async ({
      restApi,
    }) => {
      const created = await restApi.createBug();
      const persisted = await restApi.request.get(`/api/bugs/${created.id}`);
      const collection = (await (
        await restApi.request.get("/api/bugs")
      ).json()) as Array<{
        id: number;
      }>;

      expect(created).toEqual(
        expect.objectContaining({
          id: expect.any(Number),
          severity: "MID",
          state: "OPEN",
        })
      );
      expect(persisted.status()).toBe(200);
      expect(await persisted.json()).toEqual(created);
      expect(collection.some((bug) => bug.id === created.id)).toBe(true);
    });

    test("accepts supported severity casing, trims text, and ignores client-supplied state", async ({
      restApi,
    }) => {
      const cases = [
        { severity: "high", expected: "HIGH" },
        { severity: "MID", expected: "MID" },
        { severity: "low", expected: "LOW" },
        { severity: " HIGH ", expected: "HIGH" },
      ];

      for (const { severity, expected } of cases) {
        const input = restApi.newBugInput();
        const created = await restApi.createBug({
          ...input,
          title: `  ${input.title}  `,
          severity,
          owner: `  ${input.owner}  `,
          description: `  ${input.description}  `,
        });
        expect(created).toEqual({
          ...created,
          title: input.title,
          severity: expected,
          owner: input.owner,
          description: input.description,
          state: "OPEN",
        });
      }

      const withState = await restApi.request.post("/api/bugs", {
        data: { ...restApi.newBugInput(), state: "CLOSED" },
      });
      expect(withState.status()).toBe(201);
      const ignoredStateBug = (await withState.json()) as {
        id: number;
        state: string;
      };
      expect(ignoredStateBug.state).toBe("OPEN");
      restApi.trackCreatedBug(ignoredStateBug.id);
    });

    test("allows duplicate titles but creates distinct IDs", async ({
      restApi,
    }) => {
      const title = `Duplicate REST API title ${randomUUID()}`;
      const first = await restApi.createBug(restApi.newBugInput({ title }));
      const second = await restApi.createBug(restApi.newBugInput({ title }));

      expect(first.title).toBe(title);
      expect(second.title).toBe(title);
      expect(second.id).not.toBe(first.id);
    });

    test("rejects missing, blank, and invalid required fields without creating a bug", async ({
      restApi,
    }) => {
      const valid = restApi.newBugInput();
      const invalidCases = [
        { body: { ...valid, title: "" }, error: "blank_title" },
        { body: { ...valid, title: "   " }, error: "blank_title" },
        { body: { ...valid, severity: "" }, error: "blank_severity" },
        { body: { ...valid, severity: "   " }, error: "blank_severity" },
        { body: { ...valid, owner: "" }, error: "blank_owner" },
        { body: { ...valid, owner: "   " }, error: "blank_owner" },
        { body: { ...valid, description: "" }, error: "blank_description" },
        { body: { ...valid, description: "   " }, error: "blank_description" },
        { body: { ...valid, severity: "critical" }, error: "blank_severity" },
        {
          body: {
            severity: valid.severity,
            owner: valid.owner,
            description: valid.description,
          },
          error: "blank_title",
        },
        {
          body: {
            title: valid.title,
            owner: valid.owner,
            description: valid.description,
          },
          error: "blank_severity",
        },
        {
          body: {
            title: valid.title,
            severity: valid.severity,
            description: valid.description,
          },
          error: "blank_owner",
        },
        {
          body: {
            title: valid.title,
            severity: valid.severity,
            owner: valid.owner,
          },
          error: "blank_description",
        },
      ];

      for (const { body, error } of invalidCases) {
        const response = await restApi.request.post("/api/bugs", {
          data: body,
        });
        expect(response.status()).toBe(400);
        expect((await response.json()).error).toBe(error);
      }
    });

    test("rejects non-string fields, non-object bodies, and malformed JSON", async ({
      restApi,
    }) => {
      const valid = restApi.newBugInput();

      for (const field of [
        "title",
        "severity",
        "owner",
        "description",
      ] as const) {
        const response = await restApi.request.post("/api/bugs", {
          data: { ...valid, [field]: 7 },
        });
        expect(response.status()).toBe(400);
      }

      for (const data of [null, [], 7]) {
        const response = await restApi.request.post("/api/bugs", { data });
        expect(response.status()).toBe(400);
      }

      const malformed = await restApi.request.post("/api/bugs", {
        data: "{",
        headers: { "Content-Type": "application/json" },
      });
      expect(malformed.status()).toBe(400);
    });
  });

  test.describe("HTTP contract", () => {
    test("allows unauthenticated create, get, update, and delete operations", async ({
      restApi,
    }) => {
      const created = await restApi.createBug();
      const fetched = await restApi.request.get(`/api/bugs/${created.id}`);
      const updated = await restApi.request.put(`/api/bugs/${created.id}`, {
        data: { ...restApi.newBugInput(), state: "CLOSED" },
      });
      const deleted = await restApi.request.delete(`/api/bugs/${created.id}`);

      expect(fetched.status()).toBe(200);
      expect(updated.status()).toBe(200);
      expect(deleted.status()).toBe(204);
    });

    test("returns non-success for unsupported methods and unknown API paths", async ({
      restApi,
    }) => {
      const created = await restApi.createBug();
      const responses = await Promise.all([
        restApi.request.fetch("/api/health", { method: "PATCH" }),
        restApi.request.fetch("/api/bugs", { method: "PATCH" }),
        restApi.request.fetch(`/api/bugs/${created.id}`, { method: "PATCH" }),
        restApi.request.get("/api/not-a-route"),
      ]);

      for (const response of responses) {
        expect(response.status()).toBeGreaterThanOrEqual(400);
      }

      const persisted = await restApi.request.get(`/api/bugs/${created.id}`);
      expect(await persisted.json()).toEqual(created);
    });

    test("permits the configured CORS preflight origin, method, and content type", async ({
      restApi,
    }) => {
      const response = await restApi.request.fetch("/api/bugs", {
        method: "OPTIONS",
        headers: {
          Origin: "http://localhost:5173",
          "Access-Control-Request-Method": "POST",
          "Access-Control-Request-Headers": "Content-Type",
        },
      });

      expect(response.status()).toBeLessThan(400);
      expect(response.headers()["access-control-allow-origin"]).toBe(
        "http://localhost:5173"
      );
      expect(response.headers()["access-control-allow-methods"]).toContain(
        "POST"
      );
      expect(response.headers()["access-control-allow-headers"]).toContain(
        "Content-Type"
      );
    });
  });
});
