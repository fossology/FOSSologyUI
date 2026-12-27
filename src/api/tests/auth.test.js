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
import fetchTokenApi from "@/api/auth";
import { tokenExpiryDays, tokenScope } from "@/constants/auth";
import { getDate, randomString } from "@/shared/helper";
import endpoints from "@/constants/endpoints";

jest.mock("@/api/sendRequest");
jest.mock("@/shared/helper", () => ({
  ...jest.requireActual("@/shared/helper"),
  randomString: jest.fn(),
}));

describe("auth", () => {
  test("fetchTokenApi", () => {
    const username = "user";
    const password = "pass";
    const tokenName = "random";
    sendRequest.mockImplementation(() => true);
    randomString.mockReturnValue(tokenName);

    expect(fetchTokenApi(username, password)).toBe(sendRequest({}));
    expect(sendRequest).toHaveBeenCalledWith(
      expect.objectContaining({
        url: endpoints.auth.tokens(),
        method: "POST",
        body: {
          username,
          password,
          tokenName,
          tokenScope: tokenScope,
          tokenExpire: getDate(tokenExpiryDays),
        },
        addGroupName: false,
      })
    );
  });
});
