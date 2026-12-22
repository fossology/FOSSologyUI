// The v2 controller requires a search criterion and treats "0" as empty.
// An upload restricts the search scope but does not satisfy that requirement.
export function hasSearchFilter({ filename, tag, filesizemin, filesizemax, license, copyright }) {
  return [filename, tag, filesizemin, filesizemax, license, copyright]
    .some(value => !["", "0"].includes(String(value ?? "").trim()));
}
