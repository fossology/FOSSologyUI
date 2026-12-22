// "all" and an unset upload both mean that no upload filter is sent.
export function hasSearchFilter({ uploadId, filename, filesizemin, filesizemax, license, copyright }) {
  const upload = String(uploadId ?? "").trim();
  return (upload !== "" && upload !== "all") ||
    [filename, filesizemin, filesizemax, license, copyright]
      .some(value => String(value ?? "").trim() !== "");
}
