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
import {
  copyUploadApi,
  deleteUploadsApi,
  getUploadsByFolderIdApi,
  moveUploadApi,
} from "api/organizeUploads";

jest.mock("api/sendRequest", () => jest.fn());
jest.mock("shared/authHelper", () => ({ getToken: () => "test-token" }));

describe("organizeUploads", () => {
  test("getUploadsByFolderIdApi forwards folder and group filters", () => {
    getUploadsByFolderIdApi({ folderId: 1, groupName: "groupName", recursive: true });
    expect(sendRequest).toHaveBeenCalledWith(
      expect.objectContaining({
        url: endpoints.uploads.getAll(),
        method: "GET",
        headers: { Authorization: getToken() },
        queryParams: { folderId: 1, groupName: "groupName", recursive: true },
      })
    );
  });

  test("deleteUploadsApi", () => {
    const id = 1;
    const url = endpoints.uploads.delete(id);
    sendRequest.mockImplementation(() => true);

    expect(deleteUploadsApi(id)).toBe(sendRequest({}));
    expect(sendRequest).toHaveBeenCalledWith(
      expect.objectContaining({
        url,
        method: "DELETE",
        headers: {
          Authorization: getToken(),
        },
      })
    );
  });

  test.each([
    [moveUploadApi, "PATCH", endpoints.uploads.moveOrCopy],
    [copyUploadApi, "PUT", endpoints.uploads.moveOrCopy],
  ])("forwards destination folder for %s", (operation, method, endpoint) => {
    operation({ folderId: 1, uploadId: 2 });
    expect(sendRequest).toHaveBeenCalledWith(
      expect.objectContaining({
        url: endpoint(2),
        method,
        headers: { Authorization: getToken() },
        queryParams: { folderId: 1, recursive: false },
      })
    );
  });
});
