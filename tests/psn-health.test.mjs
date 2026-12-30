import { test } from "node:test";
import assert from "node:assert/strict";
import { probePsnAccess } from "../server/psn-health.mjs";

test("PSN probe validates self trophy access without passing me to the profile API", async () => {
  const client = {
    exchangeNpssoForAccessCode: async () => "fixture-code",
    exchangeAccessCodeForAuthTokens: async () => ({
      accessToken: "fixture-token",
    }),
    getUserTitles: async (auth, id, options) => {
      assert.equal(auth.accessToken, "fixture-token");
      assert.equal(id, "me");
      assert.equal(options.limit, 1);
      return { trophyTitles: [] };
    },
    getProfileFromAccountId: async () => {
      throw new Error("Profile API must not be used with me");
    },
  };
  const result = await probePsnAccess("fixture-npsso", client);
  assert.deepEqual(result, { authenticated: true, trophiesReadable: true });
  assert.equal(JSON.stringify(result).includes("fixture-token"), false);
});
test("PSN probe does not accept a token exchange object with missing credentials", async () => {
  let queried = false;
  const client = {
    exchangeNpssoForAccessCode: async () => "fixture",
    exchangeAccessCodeForAuthTokens: async () => ({}),
    getUserTitles: async () => {
      queried = true;
      return { trophyTitles: [] };
    },
  };
  await assert.rejects(probePsnAccess("fixture", client));
  assert.equal(queried, false);
});
test("PSN probe rejects an unexpected trophy payload", async () => {
  const client = {
    exchangeNpssoForAccessCode: async () => "fixture",
    exchangeAccessCodeForAuthTokens: async () => ({
      accessToken: "fixture-token",
    }),
    getUserTitles: async () => ({ error: {} }),
  };
  await assert.rejects(probePsnAccess("fixture", client));
});
