/* SPDX-License-Identifier: GPL-2.0-only */
import searchApi from "@/api/search";

jest.mock("@/shared/authHelper", () => ({
  getToken: () => "test-token",
  logout: jest.fn(),
}));
jest.mock("@/shared/storageHelper", () => ({
  getLocalStorage: () => "test-group",
  setLocalStorage: jest.fn(),
}));

describe("search request", () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
  });

  test.each(["all", undefined])("omits the all-uploads value %s from the URL", async uploadId => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      headers: new Headers(),
      json: async () => ({}),
    });

    await searchApi({ searchType: "allfiles", uploadId, license: "^MIT$" });

    const [url, options] = global.fetch.mock.calls[0];
    const params = new URL(url).searchParams;
    expect(options.method).toBe("GET");
    expect(params.get("license")).toBe("^MIT$");
    expect(params.get("searchType")).toBe("allfiles");
    expect(params.get("page")).toBe("1");
    expect(params.get("limit")).toBe("10");
    expect(params.has("uploadId")).toBe(false);
  });
});
