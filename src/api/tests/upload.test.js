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

import { disableFetchMocks, enableFetchMocks } from "jest-fetch-mock";
import sendRequest from "@/api/sendRequest";
import endpoints from "@/constants/endpoints";
import { getToken } from "@/shared/authHelper";
import {
  createUploadApi,
  createUploadUrlApi,
  createUploadVcsApi,
  getUploadByIdApi,
} from "@/api/upload";

jest.mock("@/api/sendRequest");

describe("upload", () => {
  const url = endpoints.uploads.create();
  const header = {
    folderId: "1",
    public: "public",
    ignoreScm: true,
    applyGlobal: false,
  };

  beforeEach(() => {
    sendRequest.mockImplementation(() => true);
  });

  describe("createUploadApi", () => {
    const upload = {
      folderId: 1,
      uploadDescription: "uploadDescription",
      accessLevel: "public",
      ignoreScm: true,
      applyGlobal: false,
    };
    const expectedFields = {
      uploadType: "file",
      folderId: "1",
      uploadDescription: "uploadDescription",
      public: "public",
      ignoreScm: "true",
      applyGlobal: "false",
    };

    // FormData instances always compare as equal, so check the entries instead
    const sentFields = () =>
      Object.fromEntries(sendRequest.mock.calls[0][0].body.entries());

    test("without fileInput", () => {
      expect(createUploadApi({ ...upload, fileInput: null })).toBe(true);
      expect(sendRequest).toHaveBeenCalledWith(
        expect.objectContaining({
          url,
          method: "POST",
          isMultipart: true,
          headers: {
            Authorization: getToken(),
          },
        })
      );
      expect(sentFields()).toEqual(expectedFields);
    });

    test("with fileInput", () => {
      const fileInput = new File(["My File"], "file.txt", {
        type: "text/plain",
      });

      expect(createUploadApi({ ...upload, fileInput })).toBe(true);

      const { fileInput: sentFile, ...fields } = sentFields();
      expect(sentFile.name).toBe("file.txt");
      expect(fields).toEqual(expectedFields);
    });
  });

  test("createUploadVcsApi", () => {
    const location = { vcsType: "git", url: "https://example.com/repo.git" };

    expect(createUploadVcsApi({ header, body: { location } })).toBe(true);
    expect(sendRequest).toHaveBeenCalledWith(
      expect.objectContaining({
        url,
        method: "POST",
        headers: {
          Authorization: getToken(),
        },
        body: {
          ...header,
          folderId: 1,
          uploadType: "vcs",
          location,
        },
      })
    );
  });

  test("createUploadUrlApi", () => {
    const location = { url: " https://example.com/file.zip ", name: " file " };

    expect(createUploadUrlApi({ header, body: { location } })).toBe(true);
    expect(sendRequest).toHaveBeenCalledWith(
      expect.objectContaining({
        url,
        method: "POST",
        headers: {
          Authorization: getToken(),
        },
        body: {
          ...header,
          folderId: 1,
          uploadType: "url",
          location: { url: "https://example.com/file.zip", name: "file" },
        },
      })
    );
  });

  // getUploadByIdApi calls fetch directly so that it can handle a 503 itself
  describe("getUploadByIdApi", () => {
    const uploadId = 1;

    beforeEach(() => {
      enableFetchMocks();
      fetch.resetMocks();
    });

    afterEach(() => {
      disableFetchMocks();
    });

    test("returns the upload", async () => {
      fetch.mockResponse(JSON.stringify({ id: uploadId }));

      await expect(getUploadByIdApi({ uploadId })).resolves.toEqual({
        id: uploadId,
      });
      expect(fetch).toHaveBeenCalledWith(
        endpoints.uploads.getById(uploadId),
        expect.objectContaining({ method: "GET" })
      );
    });

    test("flags a 503", async () => {
      const message = "not ready";
      fetch.mockResponse(JSON.stringify({ message }), { status: 503 });

      await expect(getUploadByIdApi({ uploadId })).resolves.toEqual({
        _status503: true,
        message,
      });
    });

    test("rejects on other errors", async () => {
      const body = { message: "not found" };
      fetch.mockResponse(JSON.stringify(body), { status: 404 });

      await expect(getUploadByIdApi({ uploadId })).rejects.toEqual({
        status: 404,
        ok: false,
        message: body.message,
        body,
      });
    });
  });
});
