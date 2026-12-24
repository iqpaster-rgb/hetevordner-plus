import {integer,sqliteTable,text,index} from 'drizzle-orm/sqlite-core';
export const orders=sqliteTable("demo_orders",{
 id:text("id").primaryKey(),
 customer:text("customer").notNull(),
 i:integer("i").notNull(), j:integer("j").notNull(),
 n:integer("n").notNull(), price:integer("price").notNull(),
 link:text("link").notNull(), state:text("state").notNull(),
 created:integer("created").notNull(), updated:integer("updated").notNull(),
 tx:text("tx").unique(), amount:integer("amount"), recipient:text("recipient")
},t=>[index('by_customer').on(t.customer,t.created),index('by_created').on(t.created)]);
