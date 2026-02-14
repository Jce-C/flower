import { db } from "./db";
import {
  interactions,
  type InsertInteraction,
  type Interaction
} from "@shared/schema";

export interface IStorage {
  getInteractions(): Promise<Interaction[]>;
  createInteraction(interaction: InsertInteraction): Promise<Interaction>;
}

export class DatabaseStorage implements IStorage {
  async getInteractions(): Promise<Interaction[]> {
    return await db.select().from(interactions);
  }

  async createInteraction(insertInteraction: InsertInteraction): Promise<Interaction> {
    const [interaction] = await db
      .insert(interactions)
      .values(insertInteraction)
      .returning();
    return interaction;
  }
}

export const storage = new DatabaseStorage();
