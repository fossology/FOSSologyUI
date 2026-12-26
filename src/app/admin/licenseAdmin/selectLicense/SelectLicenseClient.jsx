/*
 Copyright (C) 2021 Shruti Agarwal (mail2shruti.ag@gmail.com)
 SPDX-FileCopyrightText: 2025-2026 Tiyasa Kundu (tiyasakundu20@gmail.com)

SPDX-License-Identifier: GPL-2.0-only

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

"use client";

import React, { useEffect, useMemo, useState } from "react";

// UI Components
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { AlertBanner } from "@/components/ui/alert";
import { Spinner } from "@/components/Widgets";
import { Label } from "@/components/ui/label";

// Services
import { getAllLicense } from "@/services/licenses";

// Helper
import { handleError } from "@/shared/helper";

const getLicenseFamily = (shortName) => {
  if (
    shortName === "No_license_found" ||
    shortName === "Unknown license"
  ) {
    return shortName;
  }
  return shortName.split(/[\s_\-\(\[\/]/)[0];
};

const SelectLicense = () => {
  const [licenses, setLicenses] = useState([]);
  const [filter, setFilter] = useState("all");
  const [familyName, setFamilyName] = useState("");
  const [results, setResults] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);

  const [loading, setLoading] = useState(true);

  const [showMessage, setShowMessage] = useState(false);
  const [message, setMessage] = useState({
    type: "success",
    text: "",
  });

  useEffect(() => {
    getAllLicense({
      page: 1,
      limit: 1000,
      kind: "all",
    })
      .then((res) => {
        setLicenses(Array.isArray(res) ? res : []);
      })
      .catch((error) => {
        handleError(error, setMessage);
        setShowMessage(true);
      })
      .finally(() => setLoading(false));
  }, []);

  const familyNames = useMemo(() => {
    const families = new Set();

    licenses.forEach((license) => {
      if (!license.shortName) return;
      families.add(getLicenseFamily(license.shortName));
    });

    return ["All", ...Array.from(families).sort()];
  }, [licenses]);

  const handleFind = (e) => {
    e.preventDefault();

    const filtered = licenses.filter((license) => {
      if (!license.shortName) return false;
      if (familyName === "All") return true;
      return getLicenseFamily(license.shortName) === familyName;
    });

    setResults(filtered);
    setHasSearched(true);
  };

  const alertType =
    message.type === "danger" || message.type === "error"
      ? "Error"
      : message.type === "success"
      ? "Success"
      : "Info";

  return (
    <div>
      {showMessage && (
        <div className="mb-4">
          <AlertBanner
            type={alertType}
            description={message.text}
            showClose
            onClose={() => setShowMessage(false)}
          />
        </div>
      )}

      <h1 className="text-2xl font-semibold text-gray-900 mb-6">
        Select License
      </h1>

      <form onSubmit={handleFind} className="space-y-6">
        <p className="text-sm">
          What license family do you wish to view:
        </p>

        <div>
          <Label className="block mb-3">
            Filter:
          </Label>

          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-[320px]">
              <SelectValue placeholder="Select filter" />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="done" disabled>
                Checked (unavailable in API v2)
              </SelectItem>
              <SelectItem value="notdone" disabled>
                Not Checked (unavailable in API v2)
              </SelectItem>
            </SelectContent>
          </Select>

          <p className="mt-1 text-xs text-gray-500">
            Checked/Not Checked filtering is not available because API v2 does
            not return a checked status on GET /license.
          </p>
        </div>

        <div>
          <Label className="block mb-3">
            License family name:
          </Label>

          {loading ? (
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Spinner
                as="span"
                animation="border"
                size="sm"
                role="status"
                aria-hidden="true"
              />
              Loading license families...
            </div>
          ) : (
            <Select
              value={familyName}
              onValueChange={setFamilyName}
            >
              <SelectTrigger className="w-[320px]">
                <SelectValue placeholder="Select license family" />
              </SelectTrigger>

              <SelectContent>
                {familyNames.map((family) => (
                  <SelectItem key={family} value={family}>
                    {family}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        <div className="pt-2">
          <Button
            type="submit"
            variant="default"
            disabled={
              loading ||
              !filter ||
              !familyName
            }
          >
            Find
          </Button>
        </div>
      </form>

      {hasSearched && (
        <div className="mt-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">
            Matching Licenses ({results.length})
          </h2>

          {results.length === 0 ? (
            <p className="text-sm text-gray-500">
              No licenses match the selected filters.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-md border border-gray-200">
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-gray-50 text-left font-medium text-gray-700">
                  <tr>
                    <th className="px-4 py-2">Short Name</th>
                    <th className="px-4 py-2">Full Name</th>
                    <th className="px-4 py-2">Type</th>
                    <th className="px-4 py-2">Risk</th>
                    <th className="px-4 py-2">URL</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {results.map((license) => (
                    <tr key={license.id ?? license.shortName}>
                      <td className="px-4 py-2 font-medium text-gray-900 whitespace-nowrap">
                        {license.shortName}
                      </td>
                      <td className="px-4 py-2 text-gray-700">
                        {license.fullName || "-"}
                      </td>
                      <td className="px-4 py-2 text-gray-700 whitespace-nowrap">
                        {license.isCandidate ? "Candidate" : "Main"}
                      </td>
                      <td className="px-4 py-2 text-gray-700 whitespace-nowrap">
                        {license.risk ?? "-"}
                      </td>
                      <td className="px-4 py-2 text-gray-700">
                        {license.url ? (
                          <a
                            href={license.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline break-all"
                          >
                            {license.url}
                          </a>
                        ) : (
                          "-"
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SelectLicense;
