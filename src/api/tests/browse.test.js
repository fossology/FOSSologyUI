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

import sendRequest from "@/api/sendRequest";
import getBrowseDataApi from "@/api/browse";
import { getToken } from "@/shared/authHelper";
import endpoints from "@/constants/endpoints";

jest.mock("@/api/sendRequest");

describe("browse", () => {
  test("getBrowseDataApi", () => {
    const props = {
      page: 1,
      limit: 2,
      folderId: 3,
      recursive: true,
    };
    const url = endpoints.uploads.getAll();
    sendRequest.mockImplementation(() => true);

    expect(getBrowseDataApi(props)).toBe(sendRequest({}));
    expect(sendRequest).toHaveBeenCalledWith(
      expect.objectContaining({
        url,
        method: "GET",
        headers: {
          Authorization: getToken(),
        },
        queryParams: {
          folderId: props.folderId,
          recursive: props.recursive,
          page: props.page,
          limit: props.limit,
        },
      })
    );
  });
});
