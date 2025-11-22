import mysql from "mysql2/promise";
import { type Contact, type InsertContact } from "@shared/schema";

export interface IStorage {
  getAllContacts(): Promise<Contact[]>;
  getContact(id: number): Promise<Contact | undefined>;
  createContact(contact: InsertContact): Promise<Contact>;
  updateContact(id: number, contact: InsertContact): Promise<Contact | undefined>;
  deleteContact(id: number): Promise<boolean>;
}

export class MySQLStorage implements IStorage {
  private pool: mysql.Pool;

  constructor() {
    this.pool = mysql.createPool({
      host: "localhost",
      user: "root",
      password: "",
      database: "csbl",
      port: 3306,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });
    this.pool.getConnection()
      .then(() => {
        console.log("✅ MySQL connected successfully!");
      })
      .catch((err) => {
        console.error("❌ MySQL connection error:", err.message);
      });
  }

  async getAllContacts(): Promise<Contact[]> {
    const [rows] = await this.pool.query<mysql.RowDataPacket[]>(
      "SELECT * FROM contacts ORDER BY submitted_at DESC"
    );
    return rows as Contact[];
  }

  async getContact(id: number): Promise<Contact | undefined> {
    const [rows] = await this.pool.query<mysql.RowDataPacket[]>(
      "SELECT * FROM contacts WHERE id = ?",
      [id]
    );
    return rows.length > 0 ? (rows[0] as Contact) : undefined;
  }

  async createContact(contact: InsertContact): Promise<Contact> {
    const [result] = await this.pool.query<mysql.ResultSetHeader>(
      "INSERT INTO contacts (name, email, phone, message, file_path) VALUES (?, ?, ?, ?, ?)",
      [contact.name, contact.email, contact.phone || null, contact.message, contact.file_path || null]
    );

    const newContact = await this.getContact(result.insertId);
    if (!newContact) {
      throw new Error("Failed to create contact");
    }
    return newContact;
  }

  async updateContact(id: number, contact: InsertContact): Promise<Contact | undefined> {
    await this.pool.query(
      "UPDATE contacts SET name = ?, email = ?, phone = ?, message = ?, file_path = ? WHERE id = ?",
      [contact.name, contact.email, contact.phone || null, contact.message, contact.file_path || null, id]
    );

    return await this.getContact(id);
  }

  async deleteContact(id: number): Promise<boolean> {
    const [result] = await this.pool.query<mysql.ResultSetHeader>(
      "DELETE FROM contacts WHERE id = ?",
      [id]
    );
    return result.affectedRows > 0;
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}

export const storage = new MySQLStorage();
