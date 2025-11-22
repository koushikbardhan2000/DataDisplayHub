import { useState, useMemo, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import type { CheckedState } from "@radix-ui/react-checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Search, 
  Download, 
  Trash2, 
  Pencil, 
  ChevronLeft, 
  ChevronRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  FileDown,
  Minus,
  Trash,
} from "lucide-react";
import type { Contact } from "@shared/schema";

interface ContactsTableEnhancedProps {
  contacts: Contact[];
  onEdit: (contact: Contact) => void;
  onDelete: (contact: Contact) => void;
  onDownload: (contact: Contact) => void;
  onBulkDelete: (ids: number[]) => void;
}

type SortField = "name" | "email" | "submitted_at";
type SortDirection = "asc" | "desc" | null;

export function ContactsTableEnhanced({
  contacts,
  onEdit,
  onDelete,
  onDownload,
  onBulkDelete,
}: ContactsTableEnhancedProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5); // default page size for pagination
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);

  // Clear selections when contacts data changes (after mutations)
  useEffect(() => {
    setSelectedIds(new Set());
  }, [contacts]);

  // Filter contacts based on search query
  const filteredContacts = useMemo(() => {
    if (!searchQuery) return contacts;
    
    const query = searchQuery.toLowerCase();
    return contacts.filter((contact) =>
      contact.name.toLowerCase().includes(query) ||
      contact.email.toLowerCase().includes(query) ||
      (contact.phone && contact.phone.toLowerCase().includes(query)) ||
      contact.message.toLowerCase().includes(query)
    );
  }, [contacts, searchQuery]);

  // Sort filtered contacts
  const sortedContacts = useMemo(() => {
    if (!sortField || !sortDirection) return filteredContacts;

    return [...filteredContacts].sort((a, b) => {
      let aValue: any = a[sortField];
      let bValue: any = b[sortField];

      if (sortField === "submitted_at") {
        aValue = new Date(aValue).getTime();
        bValue = new Date(bValue).getTime();
      } else {
        aValue = aValue?.toString().toLowerCase() || "";
        bValue = bValue?.toString().toLowerCase() || "";
      }

      if (sortDirection === "asc") {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
  }, [filteredContacts, sortField, sortDirection]);

  // Reset to page 1 when search or filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, sortField, sortDirection]);

  // Paginate sorted contacts
  const totalPages = Math.max(1, Math.ceil(sortedContacts.length / pageSize));

  // Clamp current page when it exceeds total pages
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);
  const paginatedContacts = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    return sortedContacts.slice(start, end);
  }, [sortedContacts, currentPage, pageSize]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      if (sortDirection === "asc") {
        setSortDirection("desc");
      } else if (sortDirection === "desc") {
        setSortField(null);
        setSortDirection(null);
      }
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) return <ArrowUpDown className="w-4 h-4" />;
    if (sortDirection === "asc") return <ArrowUp className="w-4 h-4" />;
    return <ArrowDown className="w-4 h-4" />;
  };

  const getSelectAllState = (): CheckedState => {
    if (paginatedContacts.length === 0) return false;
    
    const pageIds = paginatedContacts.map((c) => c.id);
    const allSelected = pageIds.every((id) => selectedIds.has(id));
    const someSelected = pageIds.some((id) => selectedIds.has(id));
    
    if (allSelected) return true;
    if (someSelected) return "indeterminate";
    return false;
  };

  const toggleSelectAll = () => {
    const pageIds = paginatedContacts.map((c) => c.id);
    const currentState = getSelectAllState();
    const newSelected = new Set(selectedIds);
    
    // If currently checked or indeterminate, deselect all on page
    // If unchecked, select all on page
    if (currentState === true || currentState === "indeterminate") {
      pageIds.forEach((id) => newSelected.delete(id));
    } else {
      pageIds.forEach((id) => newSelected.add(id));
    }
    setSelectedIds(newSelected);
  };

  const toggleSelect = (id: number) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const handleBulkDelete = () => {
    if (selectedIds.size === 0) return;
    const idsToDelete = Array.from(selectedIds);
    onBulkDelete(idsToDelete);
  };

  const exportToCSV = () => {
    if (typeof window === 'undefined') return;
    
    const dataToExport = selectedIds.size > 0 
      ? sortedContacts.filter(c => selectedIds.has(c.id))
      : sortedContacts;

    const headers = ["ID", "Name", "Email", "Phone", "Message", "File Path", "Submitted At"];
    const csvContent = [
      headers.join(","),
      ...dataToExport.map(contact =>
        [
          contact.id,
          `"${contact.name}"`,
          `"${contact.email}"`,
          `"${contact.phone || ""}"`,
          `"${contact.message.replace(/"/g, '""')}"`,
          `"${contact.file_path || ""}"`,
          new Date(contact.submitted_at).toISOString(),
        ].join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `contacts-${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  const exportToJSON = () => {
    if (typeof window === 'undefined') return;
    
    const dataToExport = selectedIds.size > 0 
      ? sortedContacts.filter(c => selectedIds.has(c.id))
      : sortedContacts;

    const jsonContent = JSON.stringify(dataToExport, null, 2);
    const blob = new Blob([jsonContent], { type: "application/json" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `contacts-${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-4">
      {/* Search and Actions Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search contacts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {selectedIds.size > 0 && (
            <Button
              variant="destructive"
              size="sm"
              onClick={handleBulkDelete}
              className="gap-2"
              data-testid="button-bulk-delete"
            >
              <Trash2 className="w-4 h-4" />
              Delete ({selectedIds.size})
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={exportToCSV}
            className="gap-2"
            data-testid="button-export-csv"
          >
            <FileDown className="w-4 h-4" />
            CSV
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={exportToJSON}
            className="gap-2"
            data-testid="button-export-json"
          >
            <FileDown className="w-4 h-4" />
            JSON
          </Button>
        </div>
      </div>

      {/* Results Info */}
      {sortedContacts.length > 0 && (
        <div className="text-sm text-muted-foreground">
          Showing {paginatedContacts.length} of {filteredContacts.length} contacts
          {searchQuery && ` (filtered from ${contacts.length} total)`}
        </div>
      )}

      {/* Empty State */}
      {sortedContacts.length === 0 && (
        <div className="border rounded-md p-12 text-center">
          <p className="text-lg font-medium text-foreground mb-2">No contacts found</p>
          <p className="text-sm text-muted-foreground">
            {searchQuery ? "Try adjusting your search query" : "No contacts available"}
          </p>
        </div>
      )}

      {/* Table */}
      {sortedContacts.length > 0 && (
        <div className="border rounded-md">
          <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">
                <Checkbox
                  checked={getSelectAllState()}
                  onCheckedChange={toggleSelectAll}
                  data-testid="checkbox-select-all"
                />
              </TableHead>
              <TableHead className="w-16">ID</TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort("name")}
                  className="gap-2 -ml-4"
                  data-testid="button-sort-name"
                >
                  Name {getSortIcon("name")}
                </Button>
              </TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort("email")}
                  className="gap-2 -ml-4"
                  data-testid="button-sort-email"
                >
                  Email {getSortIcon("email")}
                </Button>
              </TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Message</TableHead>
              <TableHead className="w-20">Files</TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort("submitted_at")}
                  className="gap-2 -ml-4"
                  data-testid="button-sort-date"
                >
                  Submitted {getSortIcon("submitted_at")}
                </Button>
              </TableHead>
              <TableHead className="text-right w-32">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedContacts.map((contact) => (
              <TableRow key={contact.id} className="hover-elevate" data-testid={`row-contact-${contact.id}`}>
                <TableCell>
                  <Checkbox
                    checked={selectedIds.has(contact.id)}
                    onCheckedChange={() => toggleSelect(contact.id)}
                    data-testid={`checkbox-select-${contact.id}`}
                  />
                </TableCell>
                <TableCell className="font-medium">{contact.id}</TableCell>
                <TableCell className="font-medium">{contact.name}</TableCell>
                <TableCell className="text-muted-foreground">{contact.email}</TableCell>
                <TableCell className="text-muted-foreground">
                  {contact.phone || "—"}
                </TableCell>
                <TableCell>
                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {contact.message}
                  </p>
                </TableCell>
                <TableCell>
                  {contact.file_path && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onDownload(contact)}
                      className="gap-2"
                      data-testid={`button-download-${contact.id}`}
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                  )}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {formatDate(contact.submitted_at)}
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onEdit(contact)}
                      data-testid={`button-edit-${contact.id}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onDelete(contact)}
                      data-testid={`button-delete-${contact.id}`}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        </div>
      )}

      {/* Pagination */}
      {sortedContacts.length > 0 && totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Rows per page:</span>
            <Select
              value={pageSize.toString()}
              onValueChange={(value) => {
                setPageSize(parseInt(value));
                setCurrentPage(1);
              }}
            >
              <SelectTrigger className="w-20" data-testid="select-page-size">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5</SelectItem>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="25">25</SelectItem>
                <SelectItem value="50">50</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">
              Page {currentPage} of {totalPages}
            </span>
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 1}
                data-testid="button-prev-page"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                data-testid="button-next-page"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
