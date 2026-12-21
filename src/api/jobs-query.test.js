/*
 SPDX-License-Identifier: GPL-2.0-only
*/

import sendRequest from "@/api/sendRequest";
import { getAllAdminJobApi, getAllJobApi } from "@/api/jobs";
import endpoints from "@/constants/endpoints";

jest.mock("@/api/sendRequest", () => jest.fn());
jest.mock("@/shared/authHelper", () => ({ getToken: () => "test-token" }));

describe("job list requests", () => {
  beforeEach(() => jest.clearAllMocks());

  test("forwards user pagination and filters as query parameters", () => {
    getAllJobApi({ page: 2, limit: 20, status: "Failed", sort: "DESC", upload: 12 });
    expect(sendRequest).toHaveBeenCalledWith({
      url: endpoints.jobs.getAll(),
      method: "GET",
      headers: { Authorization: "test-token" },
      queryParams: { page: 2, limit: 20, status: "Failed", sort: "DESC", upload: 12 },
    });
  });

  test("forwards admin pagination and filters as query parameters", () => {
    getAllAdminJobApi({ page: 3, limit: 25, status: "Completed", sort: "ASC" });
    expect(sendRequest).toHaveBeenCalledWith({
      url: endpoints.jobs.getAllAdmin(),
      method: "GET",
      headers: { Authorization: "test-token" },
      queryParams: { page: 3, limit: 25, status: "Completed", sort: "ASC" },
    });
  });

  test("keeps default pagination for both lists", () => {
    getAllJobApi({});
    getAllAdminJobApi({});
    expect(sendRequest.mock.calls[0][0].queryParams).toEqual({
      page: 1, limit: 10, status: undefined, sort: undefined, upload: undefined,
    });
    expect(sendRequest.mock.calls[1][0].queryParams).toEqual({
      page: 1, limit: 10, status: undefined, sort: undefined,
    });
  });
});
