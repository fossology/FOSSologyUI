/*
 Copyright (C) 2021 Edgar Sherman (edgarshermangh14@gmail.com)
 SPDX-License-Identifier: GPL-2.0
 This program is free software; you can redistribute it and/or
 modify it under the terms of the GNU General Public License
 version 2 as published by the Free Software Foundation.
 This program is distributed in the hope that it will be useful,
 but WITHOUT ANY WARRANTY; without even the implied warranty of
 MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 GNU General Public License for more details.
 You should have received a copy of the GNU General Public License along
 with this program; if not, write to the Free Software Foundation, Inc.,
 51 Franklin Street, Fifth Floor, Boston, MA  02110-1301, USA.
*/

import sendRequest from "api/sendRequest";
import endpoints from "constants/endpoints";
import { getToken } from "shared/authHelper";
import searchApi from "api/search";

jest.mock("api/sendRequest", () => jest.fn());

describe("search", () => {
  test("omits the all-uploads sentinel and uses default pagination", () => {
    searchApi({ searchType: "allfiles", uploadId: "all", license: "^MIT$" });
    expect(sendRequest).toHaveBeenLastCalledWith(
      expect.objectContaining({
        queryParams: expect.objectContaining({
          searchType: "allfiles",
          uploadId: null,
          license: "^MIT$",
          page: 1,
          limit: 10,
        }),
      })
    );
  });

  test("searchApi", () => {
    const searchType = "searchType";
    const uploadId = 1;
    const filename = "filename";
    const tag = "tag";
    const filesizemin = 2;
    const filesizemax = 3;
    const license = "license";
    const copyright = "copyright";
    const page = 4;
    const limit = 5;
    const url = endpoints.search.search();
    sendRequest.mockImplementation(() => true);

    expect(
      searchApi({
        searchType,
        uploadId,
        filename,
        tag,
        filesizemin,
        filesizemax,
        license,
        copyright,
        page,
        limit,
      })
    ).toBe(sendRequest({}));
    expect(sendRequest).toHaveBeenCalledWith(
      expect.objectContaining({
        url,
        method: "GET",
        headers: { Authorization: getToken() },
        queryParams: {
          searchType,
          uploadId,
          filename,
          tag,
          filesizemin,
          filesizemax,
          license,
          copyright,
          page,
          limit,
        },
      })
    );
  });
});
