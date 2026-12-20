/*
 SPDX-FileCopyrightText: 2026 Aastha5570 (aasthagupta5570@gmail.com)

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

import React, { useEffect, useRef, useState } from "react";

import { AlertBanner } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getAllFolders } from "@/services/folders";
import { importFossologyDump } from "@/services/jobs";
import { getUploadsFolderId } from "@/services/organizeUploads";
import { getAllUsers, getUserSelf } from "@/services/users";

const ImportFossologyDumpClient = () => {
  const [folders, setFolders] = useState([]);
  const [uploads, setUploads] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedFolder, setSelectedFolder] = useState("");
  const [selectedUpload, setSelectedUpload] = useState("");
  const [selectedUser, setSelectedUser] = useState("me");
  const [selectedFile, setSelectedFile] = useState(null);
  const [loadingFolders, setLoadingFolders] = useState(true);
  const [loadingUploads, setLoadingUploads] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const fetchFolders = async () => {
      try {
        const folderList = await getAllFolders();
        if (!Array.isArray(folderList)) {
          throw new Error("The folder list could not be loaded.");
        }
        setFolders(folderList);
      } catch (error) {
        setMessage({
          type: "Error",
          text: error.message || "Failed to load folders.",
        });
      } finally {
        setLoadingFolders(false);
      }
    };

    fetchFolders();
  }, []);

  useEffect(() => {
    setSelectedUpload("");
    setUploads([]);

    if (!selectedFolder) {
      setLoadingUploads(false);
      return;
    }

    let active = true;

    const fetchUploads = async () => {
      setLoadingUploads(true);
      try {
        const uploadList = await getUploadsFolderId({
          folderId: Number(selectedFolder),
          recursive: false,
        });
        if (!Array.isArray(uploadList)) {
          throw new Error("The upload list could not be loaded.");
        }
        if (active) {
          setUploads(uploadList);
        }
      } catch (error) {
        if (active) {
          setMessage({
            type: "Error",
            text: error.message || "Failed to load uploads.",
          });
        }
      } finally {
        if (active) {
          setLoadingUploads(false);
        }
      }
    };

    fetchUploads();

    return () => {
      active = false;
    };
  }, [selectedFolder]);

  useEffect(() => {
    let active = true;

    const fetchUsers = async () => {
      try {
        const [userList, currentUser] = await Promise.all([
          getAllUsers(),
          getUserSelf(),
        ]);
        if (!Array.isArray(userList)) {
          throw new Error("The user list could not be loaded.");
        }

        const otherUsers = userList.filter((user) => {
          const isCurrentUserById =
            user.id != null &&
            currentUser?.id != null &&
            String(user.id) === String(currentUser.id);
          const isCurrentUserByName =
            user.name &&
            currentUser?.name &&
            user.name === currentUser.name;

          return !isCurrentUserById && !isCurrentUserByName;
        });
        if (active) {
          setUsers(otherUsers);
        }
      } catch (error) {
        if (active) {
          setMessage({
            type: "Error",
            text: error.message || "Failed to load users.",
          });
        }
      } finally {
        if (active) {
          setLoadingUsers(false);
        }
      }
    };

    fetchUsers();

    return () => {
      active = false;
    };
  }, []);

  const handleFileChange = (event) => {
    setSelectedFile(event.target.files?.[0] || null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!selectedFolder || !selectedUpload || !selectedFile) {
      setMessage({
        type: "Error",
        text: "Select a folder, upload, and dump file before importing.",
      });
      return;
    }

    setSubmitting(true);
    setMessage(null);

    try {
      const formData = new FormData();
      formData.append("report", selectedFile);
      formData.append(
        "importerUser",
        selectedUser === "me" ? "0" : selectedUser
      );

      const response = await importFossologyDump(selectedUpload, formData);
      setMessage({
        type: "Success",
        text:
          response?.message ||
          "The dump was submitted for import successfully.",
      });
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (error) {
      setMessage({
        type: "Error",
        text: error.message || "Failed to import the FOSSology dump.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const alertType =
    message?.type === "Error" ? "Error" : "Success";

  return (
    <div className="max-w-5xl mx-40 my-6 px-4">
      {message && (
        <div className="mb-4">
          <AlertBanner
            type={alertType}
            description={message.text}
            showClose
            onClose={() => setMessage(null)}
          />
        </div>
      )}

      <h1 className="text-2xl font-semibold text-gray-900 mb-6">
        Import FOSSology Dump
      </h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <Label className="block mb-3">
            1. Select the folder that contains the upload:
          </Label>
          <Select
            value={selectedFolder}
            onValueChange={setSelectedFolder}
            disabled={loadingFolders}
          >
            <SelectTrigger className="w-[320px]">
              <SelectValue
                placeholder={
                  loadingFolders ? "Loading folders..." : "Select Folder"
                }
              />
            </SelectTrigger>
            <SelectContent>
              {folders.map((folder) => (
                <SelectItem key={folder.id} value={String(folder.id)}>
                  {folder.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="block mb-3">
            2. Select the upload to import:
          </Label>
          <Select
            value={selectedUpload}
            onValueChange={setSelectedUpload}
            disabled={!selectedFolder || loadingUploads}
          >
            <SelectTrigger className="w-[320px]">
              <SelectValue
                placeholder={
                  loadingUploads ? "Loading uploads..." : "Select Upload"
                }
              />
            </SelectTrigger>
            <SelectContent>
              {uploads.map((upload) => (
                <SelectItem key={upload.id} value={String(upload.id)}>
                  {upload.uploadName || upload.uploadname || upload.name} (#
                  {upload.id})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {selectedFolder && !loadingUploads && uploads.length === 0 && (
            <p className="mt-2 text-sm text-gray-600">
              No uploads found in this folder.
            </p>
          )}
        </div>

        <div>
          <Label className="block mb-3">3. Select the dump file to upload:</Label>
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={handleFileChange}
          />
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              className="font-medium text-primary rounded border-primary hover:bg-accent hover:text-accent-foreground"
              onClick={() => fileInputRef.current?.click()}
            >
              Choose File
            </Button>
            <span
              className={`text-sm ${
                selectedFile ? "text-info-500" : "text-error-600"
              }`}
            >
              {selectedFile ? selectedFile.name : "No file chosen"}
            </span>
          </div>
        </div>

        <div>
          <Label className="block mb-3">
            4. Select whose decisions should be imported:
          </Label>
          <Select
            value={selectedUser}
            onValueChange={setSelectedUser}
            disabled={loadingUsers}
          >
            <SelectTrigger className="w-[320px]">
              <SelectValue
                placeholder={loadingUsers ? "Loading users..." : "Select User"}
              />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="me">Me</SelectItem>
              {users.map((user) => (
                <SelectItem key={user.id} value={String(user.id)}>
                  {user.name || user.userName || user.username}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="pt-2">
          <Button
            type="submit"
            disabled={
              !selectedFolder ||
              !selectedUpload ||
              !selectedFile ||
              submitting
            }
          >
            {submitting ? "Importing..." : "Upload and Import"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default ImportFossologyDumpClient;
