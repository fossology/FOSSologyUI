/*
 Copyright (C) 2021 Aman Dwivedi (aman.dwivedi5@gmail.com)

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

import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { randomString } from "@/shared/helper";
import makeData from "@/shared/makeData";
import Table from "../index";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const columns = [
  {
    Header: "Count",
    accessor: "count",
  },
  {
    Header: "Agent Findings",
    accessor: "agentFindings",
  },
];

const schema = () => {
  return {
    count: Math.floor(Math.random() * 100),
    agentFindings: randomString(10),
  };
};

const data = makeData(500, schema);

it("renders without crashing", () => {
  const div = document.createElement("div");
  const root = createRoot(div);
  act(() => root.render(<Table columns={columns} data={data} />));
  expect(div.querySelector("table")).not.toBeNull();
  act(() => root.unmount());
});
