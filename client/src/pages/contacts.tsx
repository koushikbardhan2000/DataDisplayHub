import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Layout } from "@/components/layout";
import { ContactFormDialog } from "@/components/contact-form-dialog";
import { DeleteConfirmationDialog } from "@/components/delete-confirmation-dialog";
import { BulkDeleteDialog } from "@/components/bulk-delete-dialog";
import { ContactsTableEnhanced } from "@/components/contacts-table-enhanced";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Users, Mail, Phone, FileText, Calendar, Pencil, Trash2, Download } from "lucide-react";
import type { Contact } from "@shared/schema";

export default function Contacts() {
  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [bulkDeleteIds, setBulkDeleteIds] = useState<number[]>([]);

  const { data: contacts, isLoading } = useQuery<Contact[]>({
    queryKey: ["/api/contacts"],
  });

  const handleEdit = (contact: Contact) => {
    setSelectedContact(contact);
    setFormOpen(true);
  };

  const handleDelete = (contact: Contact) => {
    setSelectedContact(contact);
    setDeleteOpen(true);
  };

  const handleAdd = () => {
    setSelectedContact(null);
    setFormOpen(true);
  };

  const handleFormClose = (open: boolean) => {
    if (!open) {
      setSelectedContact(null);
    }
    setFormOpen(open);
  };

  const handleBulkDelete = (ids: number[]) => {
    if (ids.length === 0) return;
    setBulkDeleteIds(ids);
    setBulkDeleteOpen(true);
  };

  const handleBulkDeleteClose = (open: boolean) => {
    setBulkDeleteOpen(open);
    if (!open) {
      setBulkDeleteIds([]);
    }
  };

  const handleDownload = async (contact: Contact) => {
    if (!contact.file_path) return;
    try {
      const response = await fetch(`/api/contacts/download/${contact.id}`);
      if (!response.ok) throw new Error("Download failed");
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = contact.file_path.split("/").pop() || "download";
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Download error:", error);
    }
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
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground" data-testid="text-page-title">
              Contact Management
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              View and manage all contact submissions
            </p>
          </div>
          <Button
            onClick={handleAdd}
            className="gap-2"
            data-testid="button-add-contact"
          >
            <Plus className="w-5 h-5" />
            <span>Add Contact</span>
          </Button>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="space-y-4">
            <Card>
              <CardContent className="p-6">
                <div className="space-y-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="flex items-center gap-4">
                      <Skeleton className="h-12 w-12 rounded-md" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-1/3" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                      <Skeleton className="h-9 w-20" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && (!contacts || contacts.length === 0) && (
          <Card>
            <CardContent className="py-16">
              <div className="text-center">
                <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-foreground mb-2">
                  No contacts yet
                </h3>
                <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
                  Get started by adding your first contact submission
                </p>
                <Button onClick={handleAdd} className="gap-2" data-testid="button-add-first-contact">
                  <Plus className="w-5 h-5" />
                  Add First Contact
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Desktop Table View with Enhanced Features */}
        {!isLoading && contacts && contacts.length > 0 && (
          <>
            <div className="hidden md:block">
              <ContactsTableEnhanced
                contacts={contacts}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onDownload={handleDownload}
                onBulkDelete={handleBulkDelete}
              />
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden space-y-4">
              {contacts.map((contact) => (
                <Card key={contact.id} className="hover-elevate" data-testid={`card-contact-${contact.id}`}>
                  <CardContent className="p-4 space-y-4">
                    {/* Contact Info */}
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          <Users className="w-5 h-5 text-primary flex-shrink-0" />
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-foreground truncate">{contact.name}</p>
                            <p className="text-xs text-muted-foreground">ID: {contact.id}</p>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                        <p className="text-sm text-muted-foreground truncate">{contact.email}</p>
                      </div>

                      {contact.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                          <p className="text-sm text-muted-foreground">{contact.phone}</p>
                        </div>
                      )}

                      <div className="flex items-start gap-2">
                        <FileText className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                        <p className="text-sm text-muted-foreground line-clamp-3">
                          {contact.message}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                        <p className="text-xs text-muted-foreground">
                          {formatDate(contact.submitted_at)}
                        </p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 pt-2 border-t border-border">
                      {contact.file_path && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDownload(contact)}
                          className="gap-2 flex-1"
                          data-testid={`button-download-mobile-${contact.id}`}
                        >
                          <Download className="w-4 h-4" />
                          Download
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(contact)}
                        className="gap-2 flex-1"
                        data-testid={`button-edit-mobile-${contact.id}`}
                      >
                        <Pencil className="w-4 h-4" />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(contact)}
                        className="gap-2 flex-1"
                        data-testid={`button-delete-mobile-${contact.id}`}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                        Delete
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Dialogs */}
      <ContactFormDialog
        open={formOpen}
        onOpenChange={handleFormClose}
        contact={selectedContact}
      />
      <DeleteConfirmationDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        contact={selectedContact}
      />
      <BulkDeleteDialog
        open={bulkDeleteOpen}
        onOpenChange={handleBulkDeleteClose}
        contactIds={bulkDeleteIds}
      />
    </Layout>
  );
}
