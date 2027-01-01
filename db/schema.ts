import { integer, sqliteTable, text, index } from 'drizzle-orm/sqlite-core';
export const requests = sqliteTable('requests', {
  id: text('id').primaryKey(),
  received: integer('received').notNull(),
  sender: text('sender').notNull(),
  kind: text('kind').notNull(),
  customer: text('customer').notNull(),
  phone: text('phone').notNull(),
  selection: text('selection').notNull(),
  comment: text('comment').notNull(),
}, table => [index('sender_received').on(table.sender, table.received)]);
